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

// ================= CHAT MEMORY =================
let chatHistory = [];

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (data?.error) {
      return res.status(500).json({
        output: `⚠️ Gemini error: ${data.error.message}`
      });
    }

    const output =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No response";

    await Timeline.create({ input, context, risk, output });

    res.json({ output });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      output: "💀 Server crashed"
    });
  }
});

// ================= CHAT API (ULTRA STABLE + MEMORY) =================
app.post("/chat", async (req, res) => {
  const { message } = req.body;

  try {
    // 🔥 Add system instruction once
    if (chatHistory.length === 0) {
      chatHistory.push({
        role: "user",
        parts: [{
          text: "You are an AI assistant with PERFECT memory. You ALWAYS remember previous messages and MUST refer to them. Never say you don't have memory."
        }]
      });
    }

    // Add user message
    chatHistory.push({
      role: "user",
      parts: [{ text: message }]
    });

    // 🔥 Limit memory (prevents Gemini crash)
    const recentHistory = chatHistory.slice(-6);

    const conversationText = recentHistory
      .map(msg => {
        const role = msg.role === "model" ? "AI" : "User";
        return `${role}: ${msg.parts[0].text}`;
      })
      .join("\n");

    const finalPrompt = `
Conversation so far:
${conversationText}

Answer the latest message clearly while remembering previous context.
`;

    let data;

    // 🔥 RETRY MECHANISM (VERY IMPORTANT)
    for (let i = 0; i < 2; i++) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: finalPrompt }] }]
          })
        }
      );

      data = await response.json();

      if (data?.candidates?.length) break;
    }

    console.log("FULL GEMINI RESPONSE:", JSON.stringify(data, null, 2));

    // 🔥 SAFE EXTRACTION
    let reply = "⚠️ No response";

    if (
      data &&
      data.candidates &&
      data.candidates.length > 0 &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts.length > 0
    ) {
      reply = data.candidates[0].content.parts[0].text;
    }

    // Save bot reply
    chatHistory.push({
      role: "model",
      parts: [{ text: reply }]
    });

    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.json({ reply: "💀 Chat error" });
  }
});

// ================= RESET CHAT =================
app.get("/reset-chat", (req, res) => {
  chatHistory = [];
  res.json({ status: "cleared" });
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
    res.status(500).json({ error: "Failed to fetch timelines" });
  }
});