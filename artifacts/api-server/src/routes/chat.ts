import { Router, type IRouter } from "express";
import { z } from "zod/v3";
import { generateMockResponse } from "../lib/mock-responses";
import {
  callLLMForResponse,
  type LLMConfig,
  type LLMProvider,
} from "../lib/llm";

const router: IRouter = Router();

const CandidateProfileSchema = z.object({
  name: z.string().min(1),
  jobTitle: z.string().default(""),
  experienceLevel: z.enum(["junior", "mid", "senior"]),
  personalityType: z.enum(["confident", "nervous", "defensive", "talkative", "reserved"]),
  skills: z.array(z.string()).default([]),
  experience: z.string().default(""),
  background: z.string().default(""),
});

const ChatMessageSchema = z.object({
  role: z.enum(["interviewer", "candidate"]),
  content: z.string(),
});

const ChatRequestSchema = z.object({
  candidate: CandidateProfileSchema,
  messages: z.array(ChatMessageSchema).default([]),
  newMessage: z.string().min(1),
});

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
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.flatten() });
    return;
  }

  const { candidate, messages, newMessage } = parsed.data;

  const llmConfig = extractLLMConfig(
    req.headers as Record<string, string | string[] | undefined>,
  );

  const mockCtx = {
    experienceLevel: candidate.experienceLevel,
    personalityType: candidate.personalityType,
    question: newMessage,
    candidateName: candidate.name,
    skills: candidate.skills,
    experience: candidate.experience,
  };

  let content: string;

  if (llmConfig) {
    try {
      content = await callLLMForResponse(
        llmConfig,
        {
          name: candidate.name,
          jobTitle: candidate.jobTitle,
          experienceLevel: candidate.experienceLevel,
          personalityType: candidate.personalityType,
          skills: candidate.skills,
          experience: candidate.experience,
          background: candidate.background,
        },
        messages,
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
