import { Router, type IRouter } from "express";
import { generateMockResponse } from "../lib/mock-responses";
import {
  callLLMForResponse,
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

router.post("/chat", async (req, res) => {
  const { candidate, messages, newMessage } = req.body as {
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
    newMessage: string;
  };

  if (!candidate || typeof newMessage !== "string") {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const llmConfig = extractLLMConfig(
    req.headers as Record<string, string | string[] | undefined>,
  );
  const conversationHistory = (messages ?? []).map((m) => ({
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

  const mockCtx = {
    level: candidate.level as "junior" | "middle" | "senior",
    personalityType: candidate.personalityType as
      | "honest"
      | "nervous"
      | "overconfident"
      | "quiet",
    question: newMessage,
    candidateName: candidate.name,
    skills: candidate.skills ?? [],
    yearsOfExperience: candidate.yearsOfExperience ?? 0,
    selfIntroduction: candidate.selfIntroduction ?? "",
  };

  let content: string;

  if (llmConfig) {
    try {
      content = await callLLMForResponse(
        llmConfig,
        candidateCtx,
        conversationHistory,
        newMessage,
      );
    } catch {
      content = generateMockResponse(mockCtx);
    }
  } else {
    content = generateMockResponse(mockCtx);
  }

  res.json({ content });
});

export default router;
