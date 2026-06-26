import { Router, type IRouter } from "express";
import { db, skillsTable } from "@workspace/db";
import { ilike, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/skills", async (req, res): Promise<void> => {
  const { category, search } = req.query as Record<string, string>;

  const conditions = [];
  if (category) conditions.push(eq(skillsTable.category, category));
  if (search) conditions.push(ilike(skillsTable.name, `%${search}%`));

  const query = db.select().from(skillsTable);
  const skills = await (conditions.length > 0
    ? conditions.length === 1 ? query.where(conditions[0]) : query.where(ilike(skillsTable.name, `%${search ?? ""}%`))
    : query
  );

  res.json(skills.map(s => ({ id: s.id, name: s.name, category: s.category, totalProviders: s.totalProviders })));
});

router.get("/skills/categories", async (_req, res): Promise<void> => {
  const skills = await db.select().from(skillsTable);
  const categoryMap = new Map<string, number>();
  for (const s of skills) {
    categoryMap.set(s.category, (categoryMap.get(s.category) ?? 0) + 1);
  }

  const categoryIcons: Record<string, string> = {
    "Technology": "💻",
    "Fashion": "👗",
    "Beauty": "💄",
    "Education": "📚",
    "Construction": "🏗️",
    "Media": "🎬",
    "Agriculture": "🌾",
    "Business Services": "💼",
    "Other": "⭐",
  };

  const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({
    name,
    count,
    icon: categoryIcons[name] ?? "⭐",
  }));

  res.json(categories);
});

export default router;
