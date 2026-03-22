import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const rawUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
// Resolve relative file: paths to absolute so the adapter finds the right DB
const url = rawUrl.startsWith("file:./")
  ? `file:${path.resolve(rawUrl.replace("file:", ""))}`
  : rawUrl;
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Demo user
  const password = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: { name: "Demo Client", email: "demo@example.com", password },
  });
  console.log("✅ User:", user.email);

  // Articles
  const articles = [
    {
      title: "Getting Started with Our Services",
      category: "onboarding",
      content: `Welcome to our client portal! This guide will help you get the most out of our services.

## What We Offer
- One-on-one coaching sessions tailored to your goals
- Group workshops on specialized topics
- Strategy sessions for business planning
- Technical training on our tools and systems

## How to Book
Navigate to the "Book a Lesson" page to request your first session. Our team will confirm your appointment within 24 hours.

## Knowledge Base
Use the knowledge base to find answers to common questions, access training materials, and review past lesson notes.`,
    },
    {
      title: "Understanding Your Progress Reports",
      category: "reporting",
      content: `Your progress reports are generated after each completed session and are available in your portal.

## Report Sections
- **Session Summary**: Key topics covered
- **Action Items**: Tasks assigned during the session
- **Next Steps**: Recommended focus areas
- **Resources**: Links and materials shared

## Accessing Reports
Reports appear in your dashboard within 24 hours of session completion. You'll receive an email notification when a new report is ready.`,
    },
    {
      title: "Cancellation and Rescheduling Policy",
      category: "policies",
      content: `We understand that schedules change. Here's our policy for cancellations and rescheduling.

## Cancellation
- Cancel at least 24 hours before your session at no charge
- Cancellations within 24 hours may be subject to a 50% session fee
- No-shows are charged the full session rate

## Rescheduling
- Rescheduling is free if done 24+ hours in advance
- You can reschedule up to 2 times per booking

## How to Cancel/Reschedule
Contact us directly or submit a new lesson request with your updated availability.`,
    },
    {
      title: "Frequently Asked Questions",
      category: "general",
      content: `Here are answers to our most common client questions.

**Q: How long are sessions?**
A: Standard sessions are 60 minutes. Extended sessions (90 min) are available on request.

**Q: Can I invite a colleague to my session?**
A: Yes! Let us know in your lesson request and we'll accommodate additional participants.

**Q: Are sessions recorded?**
A: Sessions can be recorded with your permission. Recordings are shared within 48 hours.

**Q: What platform do you use?**
A: We use Zoom for virtual sessions. A link is sent in your booking confirmation.

**Q: How do I prepare for my first session?**
A: Review your goals beforehand and come with any specific questions. No preparation is required.`,
    },
  ];

  for (const article of articles) {
    await prisma.article.upsert({
      where: { id: article.title.replace(/\s+/g, "-").toLowerCase().slice(0, 20) },
      update: {},
      create: {
        id: article.title.replace(/\s+/g, "-").toLowerCase().slice(0, 20),
        ...article,
      },
    });
  }
  console.log(`✅ ${articles.length} articles seeded`);

  // Documents
  await prisma.document.upsert({
    where: { id: "welcome-guide" },
    update: {},
    create: {
      id: "welcome-guide",
      title: "Client Welcome Guide",
      filename: "welcome-guide.pdf",
      content: "Welcome guide content placeholder. Replace with actual document content.",
      mimeType: "application/pdf",
      category: "onboarding",
    },
  });
  console.log("✅ Documents seeded");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
