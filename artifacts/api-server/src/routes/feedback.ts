import { Router, type IRouter } from "express";
import { generateMockFeedback } from "../lib/mock-responses";
import {
  callLLMForFeedback,
  type LLMConfig,
  type LLMProvider,
} from "../lib/llm";

const router: IRouter = Router();

function extractLLMConfig(
  headers: Record<string, string | string[] | undefined>,
): LLMConfig | null {
  const provider = headers["x-llm-provider"];
  const apiKey = headers["x-llm-key"];
  const model = headers["x-llm-model"];

  if (
    typeof provider === "string" &&
    provider &&
    typeof apiKey === "string" &&
    apiKey &&
    typeof model === "string" &&
    model
  ) {
    return { provider: provider as LLMProvider, apiKey, model };
  }
  return null;
}

router.post("/feedback", async (req, res) => {
  const { candidate, messages } = req.body as {
    candidate: {
      name: string;
      jobTitle: string;
      yearsOfExperience: number;
      level: string;
      personalityType: string;
      skills: string[];
      selfIntroduction: string;
    };
    messages: { role: string; content: string }[];
  };

  if (!candidate || !Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const llmConfig = extractLLMConfig(
    req.headers as Record<string, string | string[] | undefined>,
  );

  const msgs = messages.map((m) => ({
    role: m.role as "interviewer" | "candidate",
    content: m.content,
  }));

  const candidateCtx = {
    name: candidate.name,
    jobTitle: candidate.jobTitle ?? null,
    level: candidate.level,
    personalityType: candidate.personalityType,
    skills: candidate.skills ?? [],
    yearsOfExperience: candidate.yearsOfExperience ?? 0,
    selfIntroduction: candidate.selfIntroduction ?? "",
  };

  let feedback;

  if (llmConfig) {
    try {
      feedback = await callLLMForFeedback(llmConfig, candidateCtx, msgs);
    } catch {
      feedback = generateMockFeedback({
        candidateName: candidate.name,
        level: candidate.level as "junior" | "middle" | "senior",
        messages: msgs,
      });
    }
  } else {
    feedback = generateMockFeedback({
      candidateName: candidate.name,
      level: candidate.level as "junior" | "middle" | "senior",
      messages: msgs,
    });
  }

  res.json(feedback);
});

export default router;
