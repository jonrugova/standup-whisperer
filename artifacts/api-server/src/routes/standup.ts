import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, standups } from "@workspace/db";
import { GenerateStandupBody, DeleteStandupParams } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.post("/standup/generate", async (req, res): Promise<void> => {
  const parsed = GenerateStandupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { rawNotes } = parsed.data;

  let yesterday: string[] = [];
  let today: string[] = [];
  let blockers: string[] = [];

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 1024,
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant that converts messy work notes into a clean standup format.

Given raw notes, extract and organize them into three categories:
- yesterday: things completed or worked on yesterday/recently
- today: things planned for today or in progress
- blockers: anything blocking progress or waiting on something

Return ONLY valid JSON with this exact structure:
{
  "yesterday": ["item 1", "item 2"],
  "today": ["item 1", "item 2"],
  "blockers": ["item 1", "item 2"]
}

Rules:
- Each item should be a concise, action-oriented phrase starting with a capital letter
- If there are no items for a category, return an empty array
- Do not include any text outside the JSON
- Keep items brief but meaningful
- Use professional language`,
        },
        {
          role: "user",
          content: `Convert these notes into a standup:\n\n${rawNotes}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content);
    yesterday = Array.isArray(parsed.yesterday) ? parsed.yesterday : [];
    today = Array.isArray(parsed.today) ? parsed.today : [];
    blockers = Array.isArray(parsed.blockers) ? parsed.blockers : [];
  } catch (err) {
    req.log.error({ err }, "Failed to generate standup with AI");
    res.status(500).json({ error: "Failed to generate standup. Please try again." });
    return;
  }

  try {
    const [standup] = await db
      .insert(standups)
      .values({ rawNotes, yesterday, today, blockers })
      .returning();

    res.status(201).json(standup);
  } catch (err) {
    req.log.error({ err }, "Failed to save standup to database");
    res.status(500).json({ error: "Failed to save standup." });
  }
});

router.get("/standup/history", async (_req, res): Promise<void> => {
  const all = await db
    .select()
    .from(standups)
    .orderBy(desc(standups.createdAt));
  res.json(all);
});

router.delete("/standup/:id", async (req, res): Promise<void> => {
  const params = DeleteStandupParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(standups)
    .where(eq(standups.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Standup not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
