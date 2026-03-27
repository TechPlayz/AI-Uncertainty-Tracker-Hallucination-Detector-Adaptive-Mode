import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Serve frontend (IMPORTANT)
app.use(express.static("public"));

// ✅ Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// ✅ Debug API key
console.log(
  "GEMINI KEY STATUS:",
  process.env.GEMINI_API_KEY ? "✅ Active" : "❌ Missing"
);

// ✅ Main API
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

    // 🔍 Debug log
    console.log("GEMINI RESPONSE:", data);

    // ❌ Handle API errors
    if (data?.error) {
      console.error("Gemini API Error:", data.error);
      return res.status(500).json({
        output: `⚠️ Gemini error: ${data.error.message}`
      });
    }

    // ✅ Extract response safely
    const output =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No response — fallback triggered";

    res.json({ output });

  } catch (err) {
    console.error("SERVER ERROR:", err);
    res.status(500).json({
      output: "💀 Server crashed — check terminal"
    });
  }
});

// ✅ Start server
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});