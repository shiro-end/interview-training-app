import { Router, type IRouter } from "express";
import { db, sessionsTable, candidatesTable, messagesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import {
  CreateSessionBody,
  GetSessionParams,
  DeleteSessionParams,
  EndSessionParams,
  SendMessageBody,
  SendMessageParams,
  GetSessionFeedbackParams,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";
import { generateMockResponse, generateMockFeedback } from "../lib/mock-responses";
import { callLLMForResponse, callLLMForFeedback, type LLMConfig, type LLMProvider } from "../lib/llm";

const router: IRouter = Router();

function extractLLMConfig(headers: Record<string, string | string[] | undefined>): LLMConfig | null {
  const provider = headers["x-llm-provider"];
  const apiKey = headers["x-llm-key"];
  const model = headers["x-llm-model"];

  if (
    typeof provider === "string" && provider &&
    typeof apiKey === "string" && apiKey &&
    typeof model === "string" && model
  ) {
    return { provider: provider as LLMProvider, apiKey, model };
  }
  return null;
}

router.get("/sessions", async (req, res) => {
  const sessions = await db
    .select({
      id: sessionsTable.id,
      candidateId: sessionsTable.candidateId,
      status: sessionsTable.status,
      createdAt: sessionsTable.createdAt,
      completedAt: sessionsTable.completedAt,
      candidate: candidatesTable,
    })
    .from(sessionsTable)
    .leftJoin(candidatesTable, eq(sessionsTable.candidateId, candidatesTable.id))
    .orderBy(sessionsTable.createdAt);

  res.json(sessions);
});

router.post("/sessions", async (req, res) => {
  const parsed = CreateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [candidate] = await db.select().from(candidatesTable).where(eq(candidatesTable.id, parsed.data.candidateId));
  if (!candidate) {
    res.status(404).json({ error: "候補者が見つかりません" });
    return;
  }

  const [session] = await db.insert(sessionsTable).values({
    id: randomUUID(),
    candidateId: parsed.data.candidateId,
    status: "active",
  }).returning();

  res.status(201).json({ ...session, candidate });
});

router.get("/sessions/:id", async (req, res) => {
  const parsed = GetSessionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const [session] = await db
    .select({
      id: sessionsTable.id,
      candidateId: sessionsTable.candidateId,
      status: sessionsTable.status,
      createdAt: sessionsTable.createdAt,
      completedAt: sessionsTable.completedAt,
      candidate: candidatesTable,
    })
    .from(sessionsTable)
    .leftJoin(candidatesTable, eq(sessionsTable.candidateId, candidatesTable.id))
    .where(eq(sessionsTable.id, parsed.data.id));

  if (!session) {
    res.status(404).json({ error: "セッションが見つかりません" });
    return;
  }

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.sessionId, parsed.data.id))
    .orderBy(asc(messagesTable.createdAt));

  res.json({ ...session, messages });
});

router.delete("/sessions/:id", async (req, res) => {
  const parsed = DeleteSessionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  await db.delete(sessionsTable).where(eq(sessionsTable.id, parsed.data.id));
  res.status(204).send();
});

router.post("/sessions/:id/end", async (req, res) => {
  const parsed = EndSessionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, parsed.data.id));
  if (!session) {
    res.status(404).json({ error: "セッションが見つかりません" });
    return;
  }

  const [candidate] = await db.select().from(candidatesTable).where(eq(candidatesTable.id, session.candidateId));

  const [updated] = await db.update(sessionsTable)
    .set({ status: "completed", completedAt: new Date() })
    .where(eq(sessionsTable.id, parsed.data.id))
    .returning();

  res.json({ ...updated, candidate });
});

router.post("/sessions/:id/messages", async (req, res) => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const body = SendMessageBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [session] = await db
    .select({
      id: sessionsTable.id,
      candidateId: sessionsTable.candidateId,
      status: sessionsTable.status,
      candidate: candidatesTable,
    })
    .from(sessionsTable)
    .leftJoin(candidatesTable, eq(sessionsTable.candidateId, candidatesTable.id))
    .where(eq(sessionsTable.id, params.data.id));

  if (!session) {
    res.status(404).json({ error: "セッションが見つかりません" });
    return;
  }

  if (session.status === "completed") {
    res.status(400).json({ error: "このセッションは既に終了しています" });
    return;
  }

  const now = new Date();
  const candidateReplyTime = new Date(now.getTime() + 1);

  const [interviewerMessage] = await db.insert(messagesTable).values({
    id: randomUUID(),
    sessionId: params.data.id,
    role: "interviewer",
    content: body.data.content,
    createdAt: now,
  }).returning();

  const candidate = session.candidate!;
  const llmConfig = extractLLMConfig(req.headers as Record<string, string | string[] | undefined>);

  let reply: string;

  if (llmConfig) {
    try {
      const history = await db
        .select()
        .from(messagesTable)
        .where(eq(messagesTable.sessionId, params.data.id))
        .orderBy(asc(messagesTable.createdAt));

      const conversationHistory = history
        .filter((m) => m.id !== interviewerMessage.id)
        .map((m) => ({ role: m.role as "interviewer" | "candidate", content: m.content }));

      reply = await callLLMForResponse(
        llmConfig,
        {
          name: candidate.name,
          jobTitle: candidate.jobTitle ?? null,
          level: candidate.level,
          personalityType: candidate.personalityType,
          skills: candidate.skills,
          yearsOfExperience: candidate.yearsOfExperience,
          selfIntroduction: candidate.selfIntroduction,
        },
        conversationHistory,
        body.data.content
      );
    } catch (err) {
      reply = generateMockResponse({
        level: candidate.level as "junior" | "middle" | "senior",
        personalityType: candidate.personalityType as "honest" | "nervous" | "overconfident" | "quiet",
        question: body.data.content,
        candidateName: candidate.name,
        skills: candidate.skills,
        yearsOfExperience: candidate.yearsOfExperience,
        selfIntroduction: candidate.selfIntroduction,
      });
    }
  } else {
    reply = generateMockResponse({
      level: candidate.level as "junior" | "middle" | "senior",
      personalityType: candidate.personalityType as "honest" | "nervous" | "overconfident" | "quiet",
      question: body.data.content,
      candidateName: candidate.name,
      skills: candidate.skills,
      yearsOfExperience: candidate.yearsOfExperience,
      selfIntroduction: candidate.selfIntroduction,
    });
  }

  const [candidateMessage] = await db.insert(messagesTable).values({
    id: randomUUID(),
    sessionId: params.data.id,
    role: "candidate",
    content: reply,
    createdAt: candidateReplyTime,
  }).returning();

  res.json({ interviewerMessage, candidateMessage });
});

router.get("/sessions/:id/feedback", async (req, res) => {
  const parsed = GetSessionFeedbackParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const [session] = await db
    .select({
      id: sessionsTable.id,
      candidateId: sessionsTable.candidateId,
      status: sessionsTable.status,
      candidate: candidatesTable,
    })
    .from(sessionsTable)
    .leftJoin(candidatesTable, eq(sessionsTable.candidateId, candidatesTable.id))
    .where(eq(sessionsTable.id, parsed.data.id));

  if (!session) {
    res.status(404).json({ error: "セッションが見つかりません" });
    return;
  }

  if (session.status !== "completed") {
    res.status(400).json({ error: "セッションがまだ完了していません" });
    return;
  }

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.sessionId, parsed.data.id))
    .orderBy(asc(messagesTable.createdAt));

  const candidate = session.candidate!;
  const llmConfig = extractLLMConfig(req.headers as Record<string, string | string[] | undefined>);

  let feedback: {
    overallScore: number;
    summary: string;
    strengths: string[];
    improvements: string[];
    questionAnalysis: Array<{ question: string; assessment: string; rating: "excellent" | "good" | "needs_improvement" }>;
  };

  if (llmConfig) {
    try {
      feedback = await callLLMForFeedback(
        llmConfig,
        {
          name: candidate.name,
          jobTitle: candidate.jobTitle ?? null,
          level: candidate.level,
          personalityType: candidate.personalityType,
          skills: candidate.skills,
          yearsOfExperience: candidate.yearsOfExperience,
          selfIntroduction: candidate.selfIntroduction,
        },
        messages.map((m) => ({ role: m.role as "interviewer" | "candidate", content: m.content }))
      );
    } catch {
      feedback = generateMockFeedback({
        candidateName: candidate.name,
        level: candidate.level as "junior" | "middle" | "senior",
        messages,
      });
    }
  } else {
    feedback = generateMockFeedback({
      candidateName: candidate.name,
      level: candidate.level as "junior" | "middle" | "senior",
      messages,
    });
  }

  res.json({ ...feedback, sessionId: parsed.data.id });
});

export default router;
