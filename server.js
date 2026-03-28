import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ================= DEBUG =================
console.log(
  "GEMINI KEY STATUS:",
  process.env.GEMINI_API_KEY ? "✅ Active" : "❌ Missing"
);

// ================= MONGODB =================
mongoose.connect(process.env.MONGO_URI, {
  tls: true,
  serverSelectionTimeoutMS: 5000
})
  .then(() => {
    console.log("✅ MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => console.log("❌ Mongo Error:", err));


// ================= SCHEMA =================
const timelineSchema = new mongoose.Schema({
  input: String,
  context: String,
  risk: String,
  output: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Timeline = mongoose.model("Timeline", timelineSchema);


// ================= HEALTH =================
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});


// ================= MAIN API =================
app.post("/simulate", async (req, res) => {
  const { input, context, risk } = req.body;

  const prompt = `
Decision: ${input}
Context: ${context}
Risk tolerance: ${risk}

Generate STRICTLY in this format:

=== OVERALL INSIGHT ===
<short summary>

=== TIMELINE 1 (Optimistic) ===
Probability: %
- Year 1:
- Year 3:

=== TIMELINE 2 (Realistic) ===
Probability: %
- Year 1:
- Year 3:

=== TIMELINE 3 (Pessimistic) ===
Probability: %
- Year 1:
- Year 3:

=== ACTION PLAN (7 DAYS) ===
- Step 1
- Step 2
- Step 3
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    console.log("GEMINI RESPONSE:", data);

    if (data?.error) {
      console.error("Gemini API Error:", data.error);
      return res.status(500).json({
        output: `⚠️ Gemini error: ${data.error.message}`
      });
    }

    const output =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No response — fallback triggered";

    // ================= SAVE TO DB =================
    await Timeline.create({
      input,
      context,
      risk,
      output
    });

    res.json({ output });

  } catch (err) {
    console.error("SERVER ERROR:", err);
    res.status(500).json({
      output: "💀 Server crashed — check terminal"
    });
  }
});


// ================= CHAT API (STEP 5 ADDED) =================
app.post("/chat", async (req, res) => {
  const { message } = req.body;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: message }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (data?.error) {
      console.error("Gemini Chat Error:", data.error);
      return res.json({
        reply: `⚠️ ${data.error.message}`
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No response";

    res.json({ reply });

  } catch (err) {
    console.error("CHAT ERROR:", err);
    res.json({ reply: "💀 Chat server error" });
  }
});


// ================= FETCH HISTORY =================
app.get("/timelines", async (req, res) => {
  try {
    const timelines = await Timeline
      .find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(timelines);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch timelines" });
  }
});