import { Router, type IRouter } from "express";
import { db, aiChatMessagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router: IRouter = Router();

const CAREER_RESPONSES: Record<string, string[]> = {
  career_guidance: [
    "Based on your profile, here's a personalized roadmap to help you achieve your career goals:\n\n**Step 1: Foundation Skills**\nStart by mastering the core skills in your chosen field. Focus on hands-on projects that demonstrate real-world application.\n\n**Step 2: Get Certified**\nPursue recognized certifications that employers value in the African market. Look for internationally recognized programs.\n\n**Step 3: Build Your Portfolio**\nCreate 3-5 showcase projects that demonstrate your capabilities. Document your process and results clearly.\n\n**Step 4: Network Actively**\nJoin professional communities, attend virtual events, and connect with industry leaders across Africa.\n\n**Step 5: Apply Strategically**\nTarget opportunities that align with your skill level and career goals. Don't undervalue your skills!",
    "Great career question! Here's what I recommend for your journey:\n\nThe African tech and creative economy is growing rapidly. Your skills are in high demand. Focus on:\n\n1. **Upskilling consistently** — dedicate 30 minutes daily to learning\n2. **Building real projects** — employers value practical experience\n3. **Networking within Africa** — local connections open local opportunities\n4. **Showcasing your work** — your portfolio is your best CV\n\nWould you like me to suggest specific courses or opportunities?",
  ],
  job_recommendation: [
    "Based on your skills, here are some excellent opportunities I recommend:\n\n**Freelance Opportunities:**\n- Remote design projects via SkillMatch\n- Content creation for African brands\n- Web development for SMEs\n\n**Full-time Roles:**\n- Junior Developer positions at tech startups\n- Creative roles at marketing agencies\n- Entry-level positions at international companies with African offices\n\n**Internships:**\n- Tech company internships (many offer remote options)\n- NGO communications roles\n- Government digital transformation programs\n\nCheck the Jobs section for live listings matching your profile!",
  ],
  cv_assistance: [
    "Here are my top CV tips for the African job market:\n\n**1. Lead with Impact**\nStart with a strong professional summary that highlights your unique value proposition. Don't just list duties — show results.\n\n**2. Quantify Everything**\n'Increased client satisfaction by 40%' beats 'Improved client satisfaction' every time.\n\n**3. Skills Section**\nList both hard skills (software, tools) and soft skills (communication, leadership). African employers value both.\n\n**4. Local Relevance**\nHighlight experience working in African markets, understanding local contexts, and any multilingual abilities.\n\n**5. Digital Portfolio Link**\nAlways include a link to your SkillMatch profile or portfolio. Employers want to see your work.\n\n**6. Keep it Concise**\n1-2 pages maximum. Make every word earn its place.",
  ],
  interview_prep: [
    "Let me help you prepare for your interview!\n\n**Common Interview Questions & Tips:**\n\n**'Tell me about yourself'**\nStructure: Current role/situation → Key achievements → Why this opportunity\nKeep it to 2 minutes, professional and confident.\n\n**'What are your strengths?'**\nChoose strengths relevant to the role. Back each with a specific example.\n\n**'What's your greatest weakness?'**\nChoose a real weakness, but show how you're actively working to improve it.\n\n**'Why do you want to work here?'**\nResearch the company. Reference their mission, recent work, or impact in Africa.\n\n**African Market Tips:**\n- Emphasize adaptability and resourcefulness\n- Highlight experience working with limited resources creatively\n- Show cultural awareness and local market knowledge\n\n**Practice tip:** Record yourself answering questions. The playback is invaluable!",
  ],
  pricing_advice: [
    "Setting the right price for your services is crucial. Here's guidance for the African market:\n\n**Factors to Consider:**\n- Your experience level and portfolio strength\n- Market rates in your country and region\n- Client's budget and scale\n- Complexity and timeline of the project\n\n**Typical Ranges (varies by country):**\n- Junior Graphic Designer: $5-$15/hour or $50-$200/project\n- Junior Developer: $10-$25/hour\n- Content Writer: $0.05-$0.15/word\n- Photography: $50-$200/session\n- Digital Marketing: $100-$500/month\n\n**Tips:**\n1. Never undersell — it devalues the market for everyone\n2. Start with portfolio-building rates, increase as you gain reviews\n3. Bundle services for better perceived value\n4. Always have a written agreement before starting work\n\nYour SkillMatch rating directly impacts what you can charge!",
  ],
  general: [
    "Welcome to SkillMatch Africa! I'm your AI Career Coach, here to help you grow professionally.\n\nI can help you with:\n- **Career Guidance** — personalized roadmaps and advice\n- **Job Recommendations** — find opportunities matching your skills\n- **CV Assistance** — make your profile stand out\n- **Interview Prep** — practice and tips for success\n- **Pricing Advice** — know your worth in the market\n\nWhat would you like to explore today?",
    "That's a great question! The African job market is full of opportunities for skilled professionals.\n\nKey insights for 2026:\n- Remote work has opened global opportunities for African talent\n- Tech skills (especially mobile and web dev) are in high demand\n- Creative economy is booming — design, content, and media\n- Financial technology is growing rapidly across the continent\n\nYour SkillMatch profile connects you directly with employers seeking your exact skills. Keep it updated and apply consistently!\n\nWhat specific area would you like guidance on?",
  ],
};

function getAIResponse(message: string, context?: string): string {
  const ctx = context ?? "general";
  const responses = CAREER_RESPONSES[ctx] ?? CAREER_RESPONSES.general;

  const lower = message.toLowerCase();
  if (lower.includes("cv") || lower.includes("resume")) return CAREER_RESPONSES.cv_assistance[0];
  if (lower.includes("interview")) return CAREER_RESPONSES.interview_prep[0];
  if (lower.includes("price") || lower.includes("charge") || lower.includes("pay")) return CAREER_RESPONSES.pricing_advice[0];
  if (lower.includes("job") || lower.includes("work") || lower.includes("opportunit")) return CAREER_RESPONSES.job_recommendation[0];
  if (lower.includes("career") || lower.includes("become") || lower.includes("goal")) return CAREER_RESPONSES.career_guidance[0];

  return responses[Math.floor(Math.random() * responses.length)];
}

router.post("/ai/chat", async (req, res): Promise<void> => {
  const { message, context } = req.body;
  if (!message) { res.status(400).json({ error: "message is required" }); return; }

  const userId = 1;
  const sessionId = req.headers["x-session-id"] as string ?? crypto.randomUUID();

  await db.insert(aiChatMessagesTable).values({
    userId, sessionId, role: "user", content: message,
    context: context as typeof aiChatMessagesTable.$inferInsert.context ?? null,
  });

  const response = getAIResponse(message, context);

  await db.insert(aiChatMessagesTable).values({
    userId, sessionId, role: "assistant", content: response,
    context: context as typeof aiChatMessagesTable.$inferInsert.context ?? null,
  });

  const suggestions = [
    "How do I improve my CV?",
    "What jobs match my skills?",
    "How should I price my services?",
    "How do I prepare for interviews?",
  ];

  res.json({ message: response, sessionId, suggestions });
});

router.get("/ai/chat/history", async (_req, res): Promise<void> => {
  const userId = 1;
  const history = await db.select().from(aiChatMessagesTable)
    .where(eq(aiChatMessagesTable.userId, userId));

  res.json(history.map(h => ({
    id: h.id, role: h.role, content: h.content,
    context: h.context, createdAt: h.createdAt.toISOString(),
  })));
});

export default router;
