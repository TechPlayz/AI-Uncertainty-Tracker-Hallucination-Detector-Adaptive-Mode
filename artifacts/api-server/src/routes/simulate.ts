import { Router, type IRouter } from "express";
import { db, simulations } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { SimulateDecisionBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/simulate", async (req, res) => {
  const body = SimulateDecisionBody.parse(req.body);
  const { decision, context = "", riskTolerance = "medium" } = body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  res.write(`data: ${JSON.stringify({ status: "thinking", message: "Analyzing your decision..." })}\n\n`);

  const systemPrompt = `You are a Life Decision Simulator — a sophisticated AI that models alternate realities based on major life decisions. Your role is to provide realistic, nuanced, and data-driven simulations of different life paths.

You must respond with a JSON object (no markdown, no code blocks, just raw JSON) in this exact structure:
{
  "scenarios": [
    {
      "scenarioName": "string (e.g., 'The Bold Leap', 'The Cautious Path', 'The Middle Ground')",
      "probability": number (0-100, likelihood of this outcome given the decision),
      "shortTermOutcome": "string (what happens in the first year)",
      "midTermOutcome": "string (what happens in years 2-3)",
      "longTermOutcome": "string (what happens in years 5-10)",
      "keyRisks": ["string", "string", "string"],
      "keyBenefits": ["string", "string", "string"],
      "overallScore": number (0-100, quality of life score for this scenario),
      "recommendation": "string (specific actionable advice for this path)",
      "emotionalJourney": "string (what the emotional experience of this path feels like)",
      "financialImpact": "string (financial trajectory for this path)"
    }
  ],
  "overallInsight": "string (a wise, high-level insight about this decision)",
  "recommendedScenario": "string (which scenario name you recommend and why)"
}

Generate exactly 3 scenarios. Make them meaningfully different — one optimistic, one realistic, one pessimistic (but still constructive). Be specific, realistic, and empathetic. Use real-world patterns.`;

  const userMessage = `Decision: ${decision}
${context ? `Context: ${context}` : ""}
Risk Tolerance: ${riskTolerance}

Please simulate 3 alternate outcome scenarios for this life decision.`;

  res.write(`data: ${JSON.stringify({ status: "simulating", message: "Running simulations across alternate timelines..." })}\n\n`);

  let fullResponse = "";

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
      }
    }

    res.write(`data: ${JSON.stringify({ status: "processing", message: "Compiling your alternate realities..." })}\n\n`);

    const parsed = JSON.parse(fullResponse);

    await db.insert(simulations).values({
      decision,
      context,
      riskTolerance,
      result: JSON.stringify(parsed),
    });

    res.write(`data: ${JSON.stringify({ status: "done", result: parsed })}\n\n`);
  } catch (err) {
    res.write(`data: ${JSON.stringify({ status: "error", message: "Simulation failed. Please try again." })}\n\n`);
  }

  res.end();
});

export default router;
