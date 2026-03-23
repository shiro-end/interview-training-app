import { Router, type IRouter } from "express";
import { db, candidatesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateCandidateBody,
  UpdateCandidateBody,
  GetCandidateParams,
  UpdateCandidateParams,
  DeleteCandidateParams,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.get("/candidates", async (req, res) => {
  const candidates = await db.select().from(candidatesTable).orderBy(candidatesTable.createdAt);
  res.json(candidates);
});

router.post("/candidates", async (req, res) => {
  const parsed = CreateCandidateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { name, jobTitle, yearsOfExperience, skills, selfIntroduction, level, personalityType } = parsed.data;
  const [candidate] = await db.insert(candidatesTable).values({
    id: randomUUID(),
    name,
    jobTitle,
    yearsOfExperience,
    skills,
    selfIntroduction,
    level,
    personalityType,
  }).returning();

  res.status(201).json(candidate);
});

router.get("/candidates/:id", async (req, res) => {
  const parsed = GetCandidateParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const [candidate] = await db.select().from(candidatesTable).where(eq(candidatesTable.id, parsed.data.id));
  if (!candidate) {
    res.status(404).json({ error: "候補者が見つかりません" });
    return;
  }

  res.json(candidate);
});

router.put("/candidates/:id", async (req, res) => {
  const params = UpdateCandidateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const body = UpdateCandidateBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [existing] = await db.select().from(candidatesTable).where(eq(candidatesTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "候補者が見つかりません" });
    return;
  }

  const updateData: Partial<typeof candidatesTable.$inferInsert> = { updatedAt: new Date() };
  const { name, jobTitle, yearsOfExperience, skills, selfIntroduction, level, personalityType } = body.data;
  if (name !== undefined) updateData.name = name;
  if (jobTitle !== undefined) updateData.jobTitle = jobTitle;
  if (yearsOfExperience !== undefined) updateData.yearsOfExperience = yearsOfExperience;
  if (skills !== undefined) updateData.skills = skills;
  if (selfIntroduction !== undefined) updateData.selfIntroduction = selfIntroduction;
  if (level !== undefined) updateData.level = level;
  if (personalityType !== undefined) updateData.personalityType = personalityType;

  const [updated] = await db.update(candidatesTable)
    .set(updateData)
    .where(eq(candidatesTable.id, params.data.id))
    .returning();

  res.json(updated);
});

router.delete("/candidates/:id", async (req, res) => {
  const parsed = DeleteCandidateParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  await db.delete(candidatesTable).where(eq(candidatesTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
