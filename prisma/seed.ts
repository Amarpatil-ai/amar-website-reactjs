import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import type { ResumeSchema } from '@pm-portfolio/shared';

const prisma = new PrismaClient();

async function main() {
  // Admin user
  // Remove old admin if it exists
  await prisma.user.deleteMany({ where: { email: "admin@example.com" } });

  const hashedPassword = await bcrypt.hash("Amar@123", 12);
  const user = await prisma.user.upsert({
    where: { email: "amarpatil@gmail.com" },
    update: { passwordHash: hashedPassword },
    create: {
      email: "amarpatil@gmail.com",
      passwordHash: hashedPassword,
    },
  });
  console.log("Created admin user:", user.email);

  // Profile
  const profile = await prisma.profile.upsert({
    where: { id: "default-profile" },
    update: {},
    create: {
      id: "default-profile",
      fullName: "Amar Patil",
      title: "Senior Project & Program Manager",
      tagline:
        "7+ years delivering cross-functional projects with measurable outcomes",
      bio: "Strategic PM with 7+ years of experience driving delivery excellence across technology and product organizations. Expert in Agile methodologies, stakeholder management, and cross-functional team leadership.",
      email: "amar@example.com",
      phone: "+1 (555) 123-4567",
      location: "San Francisco, CA",
      linkedIn: "https://www.linkedin.com/in/amar-patil-1a285a172/",
      github: "https://github.com/amarpatil008008",
      photoUrl: null,
      metrics: {
        projects: 12,
        cycleTimeReduction: "18%",
        budgetManaged: "$2.5M",
        teamSize: "8-15",
      },
    },
  });
  console.log("Created profile:", profile.fullName);

  // Experience
  const experiences = [
    {
      company: "TechCorp Inc",
      role: "Senior Program Manager",
      period: "2021 – Present",
      description:
        "Led portfolio of enterprise digital transformation initiatives",
      achievements: [
        {
          text: "Delivered 12+ cross-functional projects on time and within budget",
          metric: "95% on-time delivery",
        },
        {
          text: "Reduced release cycle time by 18% through process optimization",
          metric: "18% improvement",
        },
        {
          text: "Managed budgets up to $2.5M across 3 concurrent programs",
          metric: "$2.5M",
        },
        {
          text: "Led distributed teams of 8–15 across Engineering, Design, and Product",
          metric: "8-15 FTE",
        },
      ],
      sortOrder: 0,
    },
    {
      company: "ScaleUp Solutions",
      role: "Project Manager",
      period: "2018 – 2021",
      description: "Drove agile delivery for SaaS product teams",
      achievements: [
        {
          text: "Implemented Scrum across 4 teams, improving velocity by 25%",
          metric: "25% velocity gain",
        },
        {
          text: "Reduced stakeholder escalation rate by 40%",
          metric: "40% reduction",
        },
        {
          text: "Led migration of legacy systems affecting 50K+ users",
          metric: "50K users",
        },
      ],
      sortOrder: 1,
    },
    {
      company: "StartupXYZ",
      role: "Technical Project Manager",
      period: "2016 – 2018",
      description: "Early-stage PM for B2B platform launch",
      achievements: [
        {
          text: "Launched MVP in 6 months with limited resources",
          metric: "6 months",
        },
        { text: "Established PMO processes from scratch", metric: "0→1" },
      ],
      sortOrder: 2,
    },
  ];

  for (const exp of experiences) {
    await prisma.experience.create({
      data: exp,
    });
  }
  console.log("Created", experiences.length, "experience entries");

  // Projects
  const projects = [
    {
      title: "Enterprise Platform Modernization",
      client: "Fortune 500 Retail",
      period: "2022 – 2023",
      problem:
        "Legacy e-commerce platform causing 40% longer release cycles and frequent outages affecting 2M+ users.",
      approach:
        "Led discovery and phased migration strategy; established cross-functional squad model; implemented CI/CD and feature flags.",
      results:
        "Reduced deployment time by 60%, zero major outages in 12 months, 30% faster feature delivery.",
      technologies: "AWS, Kubernetes, Terraform, Jira",
      sortOrder: 0,
    },
    {
      title: "Agile Transformation Initiative",
      client: "Internal",
      period: "2021 – 2022",
      problem:
        "Waterfall processes causing 6-month delivery cycles and low team morale.",
      approach:
        "Pilot Scrum with 2 teams; iterated on ceremonies; scaled to 6 teams with tailored metrics.",
      results:
        "Cycle time reduced from 6 months to 6 weeks; NPS improved by 35 points.",
      technologies: "Jira, Confluence, Miro",
      sortOrder: 1,
    },
    {
      title: "Stakeholder Communication Overhaul",
      client: "Executive Leadership",
      period: "2020 – 2021",
      problem:
        "Executive dashboards were manual, delayed, and inconsistent across programs.",
      approach:
        "Designed unified status framework; automated reporting; established cadence and escalation paths.",
      results:
        "Reporting time reduced from 8 hrs/week to 2 hrs; 90% satisfaction from leadership.",
      technologies: "Power BI, Jira, Slack",
      sortOrder: 2,
    },
  ];

  for (const proj of projects) {
    await prisma.project.create({
      data: proj,
    });
  }
  console.log("Created", projects.length, "projects");

  // Skills
  const skillGroups = [
    {
      group: "Delivery",
      items: [
        "Agile/Scrum",
        "Kanban",
        "Waterfall",
        "Hybrid",
        "Release Management",
        "Roadmapping",
      ],
    },
    {
      group: "Stakeholder",
      items: [
        "Executive Communication",
        "Vendor Management",
        "Cross-functional Leadership",
        "Conflict Resolution",
      ],
    },
    {
      group: "Agile",
      items: [
        "Sprint Planning",
        "Retrospectives",
        "Backlog Refinement",
        "Velocity Tracking",
      ],
    },
    {
      group: "Tools",
      items: ["Jira", "Confluence", "Asana", "MS Project", "Power BI", "Miro"],
    },
  ];

  let sortOrder = 0;
  for (const sg of skillGroups) {
    for (const name of sg.items) {
      await prisma.skill.create({
        data: { group: sg.group, name, sortOrder: sortOrder++ },
      });
    }
  }
  console.log("Created skills");

  // Certifications
  const certs = [
    {
      name: "Master Node JS & Deno.js, build REST APIs with Node.js, GraphQL APIs, add Authentication, use MongoDB, SQL & much more!",
      issuer: "Udemy",
      date: "2024",
      url: null,
      sortOrder: 0,
    },
    {
      name: "Advanced Prompt Engineering with ChatGPT",
      issuer: "Upgrad Education Private Limited",
      date: "2025-07-13",
      url: null,
      sortOrder: 1,
    },
  ];

  for (const c of certs) {
    await prisma.certification.create({
      data: { ...c, url: c.url || undefined },
    });
  }
  console.log("Created", certs.length, "certifications");

  // Resume templates
  const templates = [
    { key: "gradient", displayName: "Gradient (Brand)", config: {} },
    { key: "sidebardark", displayName: "Sidebar Dark", config: {} },
    { key: "modern", displayName: "Modern", config: {} },
    { key: "minimal", displayName: "Minimal (ATS)", config: {} },
    { key: "executive", displayName: "Executive", config: {} },
  ];

  for (const t of templates) {
    await prisma.resumeTemplate.upsert({
      where: { key: t.key },
      update: {},
      create: t,
    });
  }
  console.log("Created resume templates");

  // Initial resume version
  const resumeContent: ResumeSchema = {
    summary:
      "Senior Project & Program Manager with 7+ years of experience delivering cross-functional projects with measurable outcomes. Proven track record in Agile transformation, stakeholder management, and team leadership. Delivered 12+ projects, reduced cycle time by 18%, managed budgets up to $2.5M, led teams of 8–15.",
    experience: [
      {
        id: "1",
        company: "TechCorp Inc",
        role: "Senior Program Manager",
        period: "2021 – Present",
        bullets: [
          {
            text: "Delivered 12+ cross-functional projects on time and within budget",
            metric: "95% on-time delivery",
          },
          {
            text: "Reduced release cycle time by 18% through process optimization",
            metric: "18% improvement",
          },
          {
            text: "Managed budgets up to $2.5M across 3 concurrent programs",
            metric: "$2.5M",
          },
          {
            text: "Led distributed teams of 8–15 across Engineering, Design, and Product",
            metric: "8-15 FTE",
          },
        ],
      },
      {
        id: "2",
        company: "ScaleUp Solutions",
        role: "Project Manager",
        period: "2018 – 2021",
        bullets: [
          {
            text: "Implemented Scrum across 4 teams, improving velocity by 25%",
            metric: "25% velocity gain",
          },
          {
            text: "Reduced stakeholder escalation rate by 40%",
            metric: "40% reduction",
          },
        ],
      },
    ],
    skills: [
      {
        id: "1",
        name: "Delivery",
        items: ["Agile/Scrum", "Kanban", "Release Management", "Roadmapping"],
      },
      {
        id: "2",
        name: "Stakeholder",
        items: ["Executive Communication", "Cross-functional Leadership"],
      },
      {
        id: "3",
        name: "Tools",
        items: ["Jira", "Confluence", "MS Project", "Power BI"],
      },
    ],
    education: [
      { degree: "MBA", institution: "University of California", year: "2015" },
      {
        degree: "B.S. Computer Science",
        institution: "State University",
        year: "2012",
      },
    ],
    certifications: [
      {
        id: "1",
        name: "Master Node JS & Deno.js, build REST APIs with Node.js, GraphQL APIs, add Authentication, use MongoDB, SQL & much more!",
        issuer: "Udemy",
        date: "2024",
      },
      {
        id: "2",
        name: "Advanced Prompt Engineering with ChatGPT",
        issuer: "Upgrad Education Private Limited",
        date: "2025-07-13",
      },
    ],
  };

  const resumeVersion = await prisma.resumeVersion.create({
    data: {
      content: resumeContent as object,
      createdBy: user.id,
    },
  });
  console.log("Created initial resume version");

  // Public settings
  await prisma.publicSettings.upsert({
    where: { id: "default" },
    update: {
      activeResumeVersionId: resumeVersion.id,
      activeTemplateKey: "gradient",
    },
    create: {
      id: "default",
      activeResumeVersionId: resumeVersion.id,
      activeTemplateKey: "gradient",
    },
  });
  console.log("Configured public settings");

  // Site CMS - service cards and education
  const serviceCards = [
    {
      id: "1",
      icon: "delivery",
      title: "Delivery",
      description:
        "Delivered 12+ cross-functional projects on schedule. Reduced cycle time by 18% through process optimization and agile adoption.",
    },
    {
      id: "2",
      icon: "stakeholder",
      title: "Stakeholder Management",
      description:
        "Aligned 20+ stakeholders across engineering, product, and business. Built trust through transparent communication and regular updates.",
    },
    {
      id: "3",
      icon: "risk",
      title: "Risk & Planning",
      description:
        "Proactive RAID management and roadmap planning. Maintained 95%+ project delivery predictability with clear milestones.",
    },
    {
      id: "4",
      icon: "execution",
      title: "Agile Execution",
      description:
        "Led Scrum and Kanban teams of 8–15. Implemented OKRs and sprint rituals that improved team velocity by 22%.",
    },
  ];
  const education = [
    {
      id: "e1",
      title: "MBA - Operations",
      period: "2015",
      subtitle: "Management Degree",
      description:
        "Specialized in operations and project management. Graduated with distinction.",
    },
    {
      id: "e2",
      title: "B.E. - Computer Science",
      period: "2012",
      subtitle: "Engineering Degree",
      description:
        "Core foundation in software and systems. Active in technical clubs.",
    },
  ];
  await prisma.siteSection.upsert({
    where: { id: "serviceCards" },
    update: { content: serviceCards },
    create: { id: "serviceCards", content: serviceCards },
  });
  await prisma.siteSection.upsert({
    where: { id: "education" },
    update: { content: education },
    create: { id: "education", content: education },
  });
  console.log("Created site CMS sections");

  // Blog: one web developer post with inline images ({{IMAGE_0}}, {{IMAGE_1}}, {{IMAGE_2}} in content)
  const blogSlug = "getting-started-modern-web-development-2025";
  const webDevAdditionalImages = [
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    "https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&q=80",
  ];
  const webDevContent = `
<p>Modern web development has evolved rapidly. Whether you’re building a portfolio, a SaaS product, or an internal tool, the right stack and practices make a big difference.</p>
<h3>1. Frontend: React & TypeScript</h3>
<p>React remains a top choice for building interactive UIs. Pair it with <strong>TypeScript</strong> for better maintainability and fewer runtime errors. Use a meta-framework like Vite for fast dev builds and simple configuration.</p>
{{IMAGE_0}}
<h3>2. Styling & UI</h3>
<p>Tailwind CSS lets you style without leaving your JSX and keeps bundles small. For complex layouts, combine it with Flexbox and Grid. Consider a design system or component library (e.g. Headless UI, Radix) for accessible, consistent components.</p>
{{IMAGE_1}}
<h3>3. Backend & API</h3>
<p>Node.js with Express or Fastify is a natural fit if you’re already in the JavaScript ecosystem. For type-safe APIs and a single language, use something like tRPC or GraphQL. Don’t forget validation (e.g. Zod) and clear error handling.</p>
{{IMAGE_2}}
<h3>4. Data & Auth</h3>
<p>Use an ORM like Prisma for type-safe database access and migrations. For auth, JWT + refresh tokens or a provider (e.g. NextAuth, Auth0) can handle sign-in and sessions without reinventing the wheel.</p>
<h3>5. Deploy & Iterate</h3>
<p>Deploy the frontend to Vercel, Netlify, or Cloudflare Pages for quick, global CDN. Run your API on Railway, Render, or a VPS. Set up CI (e.g. GitHub Actions) for tests and deploys so you can ship with confidence.</p>
<p>Start small, ship often, and refine based on real usage. Happy building.</p>
  `.trim();
  await prisma.blogPost.upsert({
    where: { slug: blogSlug },
    update: {
      additionalImages: webDevAdditionalImages,
      content: webDevContent,
      publishedAt: new Date("2025-01-10"),
    },
    create: {
      title: "Getting Started with Modern Web Development in 2025",
      slug: blogSlug,
      excerpt:
        "A practical guide to the tools, frameworks, and practices that power today’s web applications—from React and TypeScript to deployment and performance.",
      content: webDevContent,
      imageUrl:
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
      additionalImages: webDevAdditionalImages,
      author: "Amar Patil",
      publishedAt: new Date("2025-01-10"),
    },
  });
  console.log(
    "Created blog post: Getting Started with Modern Web Development in 2025 (with inline images)",
  );

  // Blog: project roadmap post
  await prisma.blogPost.upsert({
    where: { slug: "how-to-build-project-roadmap-that-works" },
    update: {
      publishedAt: new Date("2025-01-20"),
    },
    create: {
      title: "How to Build a Project Roadmap That Works",
      slug: "how-to-build-project-roadmap-that-works",
      excerpt:
        "A step-by-step guide to creating clear, realistic project roadmaps that align teams and stakeholders and keep delivery on track.",
      content: `
<p>A good project roadmap turns strategy into a shared plan. Here’s how to build one that actually works.</p>
<h3>1. Start with outcomes</h3>
<p>Define the outcomes you want (e.g. “Launch new checkout by Q2”) before listing features. Outcomes keep the roadmap focused on value, not just tasks.</p>
<h3>2. Break into themes and milestones</h3>
<p>Group work into themes (e.g. “Checkout”, “Payments”) and set milestones with target dates. Use quarters or sprints so the roadmap stays readable and updatable.</p>
<h3>3. Involve the right people</h3>
<p>Collaborate with engineering, product, and business so the roadmap is realistic and agreed. A shared view reduces surprises and rework.</p>
<h3>4. Keep it visual and simple</h3>
<p>Use a timeline or swimlanes so everyone can see what’s when. Avoid clutter—only show what matters for planning and communication.</p>
<h3>5. Review and adjust regularly</h3>
<p>Revisit the roadmap every few weeks. Update dates and scope as you learn; treat it as a living plan, not a one-time document.</p>
<p>With these steps, your roadmap becomes a useful tool for alignment and delivery.</p>
      `.trim(),
      imageUrl:
        "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80",
      author: "Amar Patil",
      publishedAt: new Date("2025-01-20"),
    },
  });
  console.log("Created blog post: How to Build a Project Roadmap That Works");

  // Blog: learning roadmap post
  await prisma.blogPost.upsert({
    where: { slug: "web-development-learning-roadmap-2025" },
    update: {
      publishedAt: new Date("2025-02-05"),
    },
    create: {
      title: "Web Development Learning Roadmap 2025",
      slug: "web-development-learning-roadmap-2025",
      excerpt:
        "A structured path from basics to full-stack: HTML/CSS, JavaScript, React, Node, and deployment—with tips to stay on track.",
      content: `
<p>Learning web development can feel overwhelming. This roadmap gives you a clear order and focus.</p>
<h3>Phase 1: Foundations</h3>
<p>Start with <strong>HTML</strong> and <strong>CSS</strong>—structure and layout. Then add <strong>JavaScript</strong>: variables, functions, DOM, async. Build a few static sites and small interactive pages.</p>
<h3>Phase 2: Frontend</h3>
<p>Pick a framework; <strong>React</strong> is a strong choice. Learn components, state, and routing. Add <strong>TypeScript</strong> for better tooling and fewer bugs. Use Tailwind or another CSS approach for styling.</p>
<h3>Phase 3: Backend & data</h3>
<p>Learn <strong>Node.js</strong> and an API style (REST or tRPC). Add a database (e.g. PostgreSQL) and an ORM like Prisma. Build auth and simple CRUD so you understand the full request cycle.</p>
<h3>Phase 4: Deploy & iterate</h3>
<p>Deploy frontend and API (e.g. Vercel + Railway). Add CI, monitoring, and error handling. Ship a small full-stack project end to end.</p>
<p>Move step by step, build small projects at each phase, and you’ll have a solid path from zero to employable.</p>
      `.trim(),
      imageUrl:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
      author: "Amar Patil",
      publishedAt: new Date("2025-02-05"),
    },
  });
  console.log("Created blog post: Web Development Learning Roadmap 2025");

  // Blog: personal portfolio post with inline images
  const portfolioSlug = "building-a-personal-developer-portfolio";
  const portfolioAdditionalImages = [
    "https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=800&q=80",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800&q=80",
  ];
  const portfolioContent = `
<p>A personal portfolio site showcases your work, skills, and personality. Here’s how to build one that stands out.</p>
<h3>1. Define your goals</h3>
<p>Decide what you want: job leads, freelance clients, or simply a home for your projects. Your goals shape the structure and content—minimal and focused usually works best.</p>
{{IMAGE_0}}
<h3>2. Choose your stack</h3>
<p>Use what you know: static HTML/CSS, React, or a framework like Next.js. Add a blog or case studies if you want to show your thinking. Keep deployment simple (Vercel, Netlify) so you can ship quickly.</p>
{{IMAGE_1}}
<h3>3. Show real work</h3>
<p>Highlight 3–5 strong projects with clear descriptions, tech used, and links (live + code). Screenshots or short demos help. Write a sentence or two on what you learned or what problem you solved.</p>
{{IMAGE_2}}
<h3>4. Polish and share</h3>
<p>Make it fast and readable on mobile. Add a clear contact or “Hire me” section. Then share the link on LinkedIn, GitHub, and your resume so recruiters and clients can find you.</p>
<p>Ship it, then improve it over time. A simple portfolio that’s live is better than a perfect one that isn’t.</p>
  `.trim();
  await prisma.blogPost.upsert({
    where: { slug: portfolioSlug },
    update: {
      additionalImages: portfolioAdditionalImages,
      content: portfolioContent,
      publishedAt: new Date("2025-02-20"),
    },
    create: {
      title: "Building a Personal Developer Portfolio",
      slug: portfolioSlug,
      excerpt:
        "How to build a portfolio site that showcases your projects and skills—from goals and stack to real work and sharing it with the world.",
      content: portfolioContent,
      imageUrl:
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80",
      additionalImages: portfolioAdditionalImages,
      author: "Amar Patil",
      publishedAt: new Date("2025-02-20"),
    },
  });
  console.log(
    "Created blog post: Building a Personal Developer Portfolio (with inline images)",
  );

  // Blog: global AI & work trends (today's topic)
  const todaySlug = "how-ai-is-changing-work-in-2026";
  const todayAdditionalImages = [
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80",
    "https://images.unsplash.com/photo-1581090700227-1e37b190418e?w=800&q=80",
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
  ];
  const todayContent = `
<p>AI is no longer a future trend—it’s a daily reality that’s reshaping how teams plan, build, and ship work across the world.</p>
{{IMAGE_0}}
<h3>1. From tasks to workflows</h3>
<p>Modern AI tools don’t just automate single tasks like summarising a document—they plug into entire workflows: planning, coding, QA, reporting, and customer support. Teams that design their processes around AI see faster cycles and fewer handoffs.</p>
<p>For example, a product team might use AI to turn meeting notes into user stories, generate test cases, and draft release notes, all from the same source of truth.</p>
{{IMAGE_1}}
<h3>2. Human judgment matters more, not less</h3>
<p>As AI generates more options, the real edge is deciding what to ship and what to ignore. Clear goals, good product judgment, and strong communication are now the key skills that separate high‑impact professionals from everyone else.</p>
<p>Teams that treat AI outputs as “suggestions to review” instead of “truth to copy‑paste” avoid mistakes and ship work that still feels human.</p>
<h3>3. Skills are shifting to “explain + orchestrate”</h3>
<p>In 2026, it’s not enough to know tools—you need to be able to explain problems clearly, break work into steps, and orchestrate AI plus human expertise. People who can turn messy ideas into structured prompts and repeatable systems are in highest demand.</p>
<p>This shows up in every role: engineers, PMs, designers, analysts, and even operations leaders all benefit from being able to design good workflows for AI to plug into.</p>
{{IMAGE_2}}
<h3>4. Start small, measure, then scale</h3>
<p>The most successful teams don’t “AI‑transform” everything at once. They pick one painful workflow, automate 20–30% with AI, measure the impact, and then expand. That compounding improvement is where real productivity gains come from.</p>
<h3>5. Practical steps to get started this week</h3>
<ul>
  <li><strong>Pick one workflow</strong> that wastes time today—status reports, manual QA, backlog grooming, or stakeholder updates.</li>
  <li><strong>Write down the steps</strong> in that workflow and decide where AI can draft or summarise instead of a human starting from zero.</li>
  <li><strong>Measure the impact</strong> for two weeks: time saved, quality, fewer handoffs, or fewer context‑switches.</li>
  <li><strong>Document the playbook</strong> so your team can repeat it and improve over time.</li>
</ul>
<p>If you treat AI as a teammate, not a magic trick, you can ship faster, communicate better, and focus more of your time on the work only humans can do.</p>
  `.trim();

  await prisma.blogPost.upsert({
    where: { slug: todaySlug },
    update: {
      content: todayContent,
      additionalImages: todayAdditionalImages,
      publishedAt: new Date("2026-03-10"),
    },
    create: {
      title: "How AI Is Changing Work in 2026",
      slug: todaySlug,
      excerpt:
        "A practical look at how AI is reshaping day‑to‑day work around the world—from workflows and skills to how teams plan and ship.",
      content: todayContent,
      imageUrl: todayAdditionalImages[0],
      additionalImages: todayAdditionalImages,
      author: "Amar Patil",
      publishedAt: new Date("2026-03-10"),
    },
  });
  console.log("Created blog post: How AI Is Changing Work in 2026");

  // Blog: Vibe Coding — hottest tech topic of March 2026
  const vibeCodingSlug = "vibe-coding-ai-agents-software-development-2026";
  const vibeCodingAdditionalImages = [
    "https://images.unsplash.com/photo-1607798748738-b15c40d33d57?w=800&q=80", // developer at glowing screen
    "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=800&q=80", // code on screen close-up
    "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80", // AI / robot concept
  ];
  const vibeCodingContent = `
<p>It's March 2026, and the way we write software has fundamentally changed. A new style of development has taken over the industry — called <strong>vibe coding</strong> — where you describe what you want in plain English, and an AI agent writes, tests, and ships the code alongside you. This isn't autocomplete. This is a new programming paradigm.</p>
{{IMAGE_0}}
<h2>What Is Vibe Coding?</h2>
<p>The term "vibe coding" was coined by AI researcher <strong>Andrej Karpathy</strong> in early 2025 to describe the experience of coding almost entirely through natural language prompts, letting AI handle the implementation details while the developer focuses on intent and direction.</p>
<p>Instead of writing every line yourself, you describe the problem, review the generated output, steer corrections, and orchestrate multiple AI steps. Think of it less like typing code and more like <em>directing a very fast, very literal engineer</em> who needs clear specifications.</p>
<pre><code class="language-text">// Classic approach
function calculateDiscount(price, pct) {
  return price - (price * pct / 100);
}

// Vibe coding approach
// Prompt: "Write a discount calculator that handles edge cases:
//  negative prices, >100% discounts, and currency rounding"
// → AI generates full implementation + unit tests in seconds</code></pre>

<h2>The Tools Driving This Shift</h2>
<p>Several AI coding tools have reached a level of capability in 2026 that makes vibe coding genuinely productive rather than a novelty:</p>
<ul>
  <li><strong>Cursor</strong> — An AI-native IDE that understands your entire codebase, not just the current file. You can ask it to refactor across 20 files, add a feature end-to-end, or debug a complex bug by describing the symptom.</li>
  <li><strong>GitHub Copilot Workspace</strong> — Turns a GitHub issue into a full working pull request: spec, code, tests, and PR description, all in one flow.</li>
  <li><strong>Claude Code</strong> (Anthropic) — A terminal-native agent that can read your project, run commands, write files, and iterate until tests pass. Used heavily for greenfield projects.</li>
  <li><strong>Devin</strong> (Cognition) — The first "fully autonomous" software engineer that can take a ticket, plan the work, write code, run tests, and open a PR with zero human input in the loop.</li>
</ul>
{{IMAGE_1}}
<h2>How Agentic Coding Actually Works</h2>
<p>The key difference between AI autocomplete (2023-era Copilot) and modern vibe coding is <strong>agency</strong>. Today's tools don't just predict the next line — they:</p>
<ol>
  <li><strong>Read the full context</strong> — project structure, README, existing patterns, open issues</li>
  <li><strong>Plan multi-step work</strong> — break a task into sub-tasks and execute sequentially</li>
  <li><strong>Use tools</strong> — run shell commands, execute tests, read error output, fix and retry</li>
  <li><strong>Self-correct in a loop</strong> — if tests fail, they debug and try again without human prompting</li>
</ol>
<pre><code class="language-bash"># A typical Cursor / Claude Code session in 2026:

$ cursor "Add dark mode to the settings page.
  - Use the existing Tailwind dark: classes pattern
  - Persist the preference in localStorage
  - Add a toggle button in the top navbar
  - Make sure existing tests still pass"

# Agent reads codebase → plans 6 steps → edits 4 files →
# runs npm test → fixes one failing test → reports done ✓</code></pre>

<h2>The Skills That Matter Most Now</h2>
<p>Vibe coding doesn't eliminate the need for developers — it massively raises the ceiling for what a single developer can build and shifts the valued skills:</p>
<table>
  <thead>
    <tr><th>Before (2023)</th><th>Now (2026)</th></tr>
  </thead>
  <tbody>
    <tr><td>Memorising syntax and APIs</td><td>Writing precise, unambiguous specifications</td></tr>
    <tr><td>Line-by-line implementation</td><td>Architecture and system design thinking</td></tr>
    <tr><td>Debugging by reading stack traces</td><td>Describing bug symptoms clearly to an agent</td></tr>
    <tr><td>Writing boilerplate</td><td>Code review and quality judgment</td></tr>
    <tr><td>Deep knowledge of one stack</td><td>Broad understanding of patterns across stacks</td></tr>
  </tbody>
</table>
<p>The engineers who thrive in 2026 are those who can <strong>decompose problems clearly</strong>, <strong>evaluate AI output critically</strong>, and know when to trust the agent vs. when to take the wheel.</p>
{{IMAGE_2}}
<h2>The Risks and Limits</h2>
<p>Vibe coding is powerful but comes with real dangers that the best teams actively manage:</p>
<ul>
  <li><strong>Confidence without correctness</strong> — AI code compiles and often runs, but may have subtle logic bugs, security holes, or performance issues. Review matters more than ever.</li>
  <li><strong>Context drift</strong> — Long agentic sessions can accumulate misunderstandings. Break big tasks into smaller checkpoints and review intermediate output.</li>
  <li><strong>Copy-paste hallucinations</strong> — AI confidently uses APIs that don't exist or are deprecated. Always verify library calls and version compatibility.</li>
  <li><strong>Over-reliance erodes fundamentals</strong> — Junior engineers who skip learning the fundamentals struggle to catch agent mistakes. Understanding <em>why</em> code works is still essential.</li>
</ul>
<h2>A Practical Workflow for 2026</h2>
<p>Here's the workflow the most productive engineering teams are using right now:</p>
<ol>
  <li><strong>Write a spec first</strong> — Even a short bulleted list of requirements and constraints stops the agent from going off-track.</li>
  <li><strong>Start with tests</strong> — Ask the agent to write tests first (TDD-style). This gives it a clear goal to hit and gives you an objective signal when it's done.</li>
  <li><strong>Review in small chunks</strong> — Don't let the agent write 500 lines then review it all at once. Check every 50–100 lines.</li>
  <li><strong>Own the architecture</strong> — Let the agent fill in implementation, but you decide on folder structure, data models, and API design.</li>
  <li><strong>Run in CI/CD like normal</strong> — AI-generated code goes through the same linting, testing, and review pipeline. No shortcuts.</li>
</ol>
<h2>What Comes Next</h2>
<p>The trajectory from here is clear: agents that can handle entire features end-to-end, multi-agent systems where one AI plans while another codes and a third reviews, and eventually AI contributors that work asynchronously from an issue backlog while humans focus on vision and judgment.</p>
<p>The developers who will define the next decade of software are those learning to work <em>with</em> these agents — setting direction, reviewing critically, and building systems that are designed to be maintained and extended by AI and humans together.</p>
<p>The code is getting written faster than ever. The question now is whether the <em>right</em> code is getting built — and that's still a deeply human job.</p>
  `.trim();

  await prisma.blogPost.upsert({
    where: { slug: vibeCodingSlug },
    update: {
      title:
        "Vibe Coding in 2026: How AI Agents Are Rewriting Software Development",
      excerpt:
        "From Cursor to Claude Code to Devin — a deep dive into vibe coding, the AI-native development workflow that is reshaping how engineers write, review, and ship code in 2026.",
      content: vibeCodingContent,
      imageUrl:
        "https://images.unsplash.com/photo-1607798748738-b15c40d33d57?w=800&q=80",
      additionalImages: vibeCodingAdditionalImages,
      publishedAt: new Date("2026-03-16"),
    },
    create: {
      title:
        "Vibe Coding in 2026: How AI Agents Are Rewriting Software Development",
      slug: vibeCodingSlug,
      excerpt:
        "From Cursor to Claude Code to Devin — a deep dive into vibe coding, the AI-native development workflow that is reshaping how engineers write, review, and ship code in 2026.",
      content: vibeCodingContent,
      imageUrl:
        "https://images.unsplash.com/photo-1607798748738-b15c40d33d57?w=800&q=80",
      additionalImages: vibeCodingAdditionalImages,
      author: "Amar Patil",
      publishedAt: new Date("2026-03-16"),
    },
  });
  console.log("Created blog post: Vibe Coding in 2026");

  // Blog: developer & DevOps (fixed date so it never collides with the next post on the same seed run)
  const devOpsNewsSlug = "developer-devops-top-priorities-pipelines-ai-2026";
  const devOpsPublishedAt = new Date("2026-03-20");
  const devOpsHeroImage =
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80";
  const devOpsAdditionalImages = [
    "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
  ];
  const devOpsContent = `
<p>Across the industry, the biggest conversations for <strong>developers</strong> and <strong>DevOps / platform teams</strong> are converging on a few themes: shipping faster without breaking trust, securing the software supply chain, and folding AI into delivery pipelines in a controlled way. Here’s a practical snapshot you can use to align your team and your résumé.</p>
{{IMAGE_0}}
<h3>1. AI in the SDLC — from novelty to policy</h3>
<p>Teams are standardising how AI assists coding, reviews, and docs: approved tools, data boundaries, and mandatory human review for security-sensitive changes. The winning pattern is the same as with any dependency: <strong>pin versions, audit usage, and keep CI as the gatekeeper</strong>.</p>
<h3>2. Platform engineering &amp; golden paths</h3>
<p>Instead of every squad reinventing CI, environments, and observability, organisations invest in <strong>internal developer platforms (IDPs)</strong> and “golden paths” — templates, paved roads, and self-service APIs that reduce cognitive load and toil for DevOps.</p>
{{IMAGE_1}}
<h3>3. Supply chain security &amp; SBOMs</h3>
<p>Regulators and customers increasingly expect <strong>provenance, SBOMs, and signed artifacts</strong>. DevOps owns automation for scanning, policy-as-code in pipelines, and rapid patching when upstream CVEs land.</p>
<h3>4. GitOps, progressive delivery, and safer releases</h3>
<p>Declarative infra, automated rollouts, feature flags, and canary/blue-green patterns are table stakes for teams that ship daily. The goal is <strong>fast feedback and fast rollback</strong> without heroics.</p>
{{IMAGE_2}}
<h3>5. Cost, reliability, and FinOps</h3>
<p>Cloud bills and SLOs share the spotlight: engineering and finance collaborate on <strong>right-sizing, autoscaling guardrails, and error budgets</strong> so velocity doesn’t trade off against stability or budget.</p>
<h3>What you can do this week</h3>
<ul>
  <li>Document one <strong>golden path</strong> (e.g. “new service from repo to prod”) and time how long it actually takes.</li>
  <li>Add or tighten <strong>SBOM / dependency scanning</strong> in CI for your main apps.</li>
  <li>Write a one-page <strong>AI usage policy</strong> for your team (allowed tools, no-secrets rules, review requirements).</li>
</ul>
<p>Staying current isn’t about chasing every headline — it’s about <strong>repeatable delivery, measurable security, and platforms that make good defaults easy</strong>. That’s what separates teams that merely deploy from teams that scale.</p>
  `.trim();

  await prisma.blogPost.upsert({
    where: { slug: devOpsNewsSlug },
    update: {
      title:
        "Developer & DevOps in Focus: Pipelines, AI, and Platform Engineering",
      excerpt:
        "What engineering and DevOps teams are prioritising globally: AI in the SDLC, platform engineering, supply-chain security, GitOps, and FinOps — with actions you can take this week.",
      content: devOpsContent,
      imageUrl: devOpsHeroImage,
      additionalImages: devOpsAdditionalImages,
      publishedAt: devOpsPublishedAt,
    },
    create: {
      title:
        "Developer & DevOps in Focus: Pipelines, AI, and Platform Engineering",
      slug: devOpsNewsSlug,
      excerpt:
        "What engineering and DevOps teams are prioritising globally: AI in the SDLC, platform engineering, supply-chain security, GitOps, and FinOps — with actions you can take this week.",
      content: devOpsContent,
      imageUrl: devOpsHeroImage,
      additionalImages: devOpsAdditionalImages,
      author: "Amar Patil",
      publishedAt: devOpsPublishedAt,
    },
  });
  console.log("Created blog post: Developer & DevOps in Focus");

  // Blog: DevOps — AIOps, OpenTelemetry, and modern observability
  const devOpsObservabilitySlug =
    "aiops-opentelemetry-observability-devops-2026";
  const devOpsObservabilityPublishedAt = new Date("2026-03-24"); // newer than Developer & DevOps post above
  const devOpsObservabilityHeroImage =
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80";
  const devOpsObservabilityAdditionalImages = [
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&q=80",
  ];
  const devOpsObservabilityContent = `
<p>A strong current focus in DevOps is <strong>observability that actually helps you ship and sleep</strong> — not just more dashboards. Teams are converging on open standards, AI-assisted triage, and practices borrowed from SRE: SLOs, error budgets, and blameless postmortems.</p>
{{IMAGE_0}}
<h3>1. AIOps: AI as a copilot, not an autopilot</h3>
<p>Modern stacks produce huge telemetry volume. The shift is using ML/AI to <strong>rank anomalies, correlate signals, and suggest root causes</strong> — while humans approve changes and own incidents. The goal is fewer false pages and faster MTTR, not replacing on-call judgement.</p>
<h3>2. OpenTelemetry: one pipeline for traces, metrics, and logs</h3>
<p><strong>OpenTelemetry (OTel)</strong> has become the default way to instrument services once and export to your backend of choice (Jaeger, Grafana, Datadog, etc.). Standardised context propagation means you can follow a request across microservices without bespoke logging hacks.</p>
{{IMAGE_1}}
<h3>3. SLOs and error budgets — engineering trade-offs in plain numbers</h3>
<p>Reliability is a product decision. Defining <strong>service-level objectives (SLOs)</strong> and <strong>error budgets</strong> lets platform and product teams agree when to prioritise features vs stability work — and when to slow releases or invest in resilience.</p>
<h3>4. eBPF and “zero-touch” infrastructure insight</h3>
<p><strong>eBPF</strong> lets you observe network and kernel behaviour with low overhead, which matters for Kubernetes and high-throughput services. It complements application-level OTel rather than replacing it.</p>
{{IMAGE_2}}
<h3>What to try on your team this sprint</h3>
<ul>
  <li>Pick <strong>one critical user journey</strong> and add end-to-end tracing with OTel.</li>
  <li>Define one <strong>SLO</strong> (e.g. API latency or success rate) and wire an alert to the budget, not every blip.</li>
  <li>Run a <strong>blameless retro</strong> on the last noisy alert — tune thresholds or fix the system, not the pager.</li>
</ul>
<p>What matters in DevOps today isn’t a single tool — it’s <strong>measurable reliability, portable telemetry, and humans plus AI in the loop</strong>. That’s the stack teams are building toward.</p>
  `.trim();

  await prisma.blogPost.upsert({
    where: { slug: devOpsObservabilitySlug },
    update: {
      title: "AIOps, OpenTelemetry, and SLO-Driven Reliability",
      excerpt:
        "AI-assisted observability, OpenTelemetry, SLOs and error budgets, and eBPF are central to many DevOps conversations — with concrete steps your team can take this sprint.",
      content: devOpsObservabilityContent,
      imageUrl: devOpsObservabilityHeroImage,
      additionalImages: devOpsObservabilityAdditionalImages,
      publishedAt: devOpsObservabilityPublishedAt,
    },
    create: {
      title: "AIOps, OpenTelemetry, and SLO-Driven Reliability",
      slug: devOpsObservabilitySlug,
      excerpt:
        "AI-assisted observability, OpenTelemetry, SLOs and error budgets, and eBPF are central to many DevOps conversations — with concrete steps your team can take this sprint.",
      content: devOpsObservabilityContent,
      imageUrl: devOpsObservabilityHeroImage,
      additionalImages: devOpsObservabilityAdditionalImages,
      author: "Amar Patil",
      publishedAt: devOpsObservabilityPublishedAt,
    },
  });
  console.log(
    "Created blog post: AIOps, OpenTelemetry, and SLO-Driven Reliability",
  );

  // Blog: coding & React ecosystem briefing (remove legacy slug row if re-seeding)
  await prisma.blogPost.deleteMany({
    where: { slug: "coding-react-daily-briefing-2026-03-30" },
  });
  const dailyBriefSlug = "react-javascript-ecosystem-briefing";
  const dailyBriefPublishedAt = new Date("2026-03-30");
  const dailyBriefHeroImage =
    "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80";
  const dailyBriefAdditionalImages = [
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&q=80",
  ];
  const dailyBriefContent = `
<p>A quick briefing for developers on what’s moving in <strong>JavaScript</strong>, <strong>React</strong>, and adjacent tooling. Use it to prioritise learning and backlog work this week.</p>
{{IMAGE_0}}
<h3>1. Tooling: speed is the product</h3>
<p>Build and dev performance keep improving across the stack. <strong>Vite</strong> continues to push faster cold starts and leaner production output; teams adopting <strong>Rolldown</strong>-style bundling report shorter CI times and happier laptops. On the full-stack side, recent <strong>Next.js</strong> releases have doubled down on <strong>Turbopack</strong>, faster Server Component payloads, and quicker <code>next dev</code> startup — worth reading the official release notes if you ship on App Router.</p>
<p><strong>Takeaway:</strong> If your DX feels slow, audit <strong>Node version</strong>, <strong>lockfile</strong>, and whether you’re still on a legacy bundler path before rewriting features.</p>
<h3>2. React: less ceremony, clearer data flow</h3>
<p>The ecosystem is nudging us away from using <code>useEffect</code> as a default for “when X changes, do Y.” Prefer <strong>event handlers</strong>, <strong>derived state</strong>, and framework primitives (e.g. Server Actions, loaders) where they fit. The <strong>React Compiler</strong> story has matured: let the compiler memoise where it can, and keep your component trees easy to reason about.</p>
<p><strong>Takeaway:</strong> For new features, ask: “Can this be <strong>derived</strong> or handled in the <strong>server layer</strong>?” before reaching for effects.</p>
{{IMAGE_1}}
<h3>3. AI + UI: streaming, agents, and guardrails</h3>
<p>Product teams want chat, copilots, and summarisation inside React apps. The pattern that scales is <strong>streaming responses</strong> (SSE or similar), explicit loading and error boundaries, and <strong>server-side</strong> orchestration so API keys never touch the browser. “Agentic” coding tools (IDE assistants, CLI agents) are mainstream — the skill shift is <strong>spec clarity</strong> and <strong>review discipline</strong>, not typing speed.</p>
<p><strong>Takeaway:</strong> Ship a thin vertical slice: one AI-backed flow with metrics (latency, cost per request, error rate) before expanding.</p>
<h3>4. TypeScript &amp; APIs stay non-negotiable</h3>
<p>End-to-end typing (<strong>tRPC</strong>, <strong>Zod</strong>, OpenAPI codegen) and strict TS settings still prevent the most expensive bugs. Pair that with dependency updates and supply-chain scanning in CI.</p>
<h3>What to do next</h3>
<ul>
  <li>Skim your framework’s <strong>latest release notes</strong> (React, Next, Vite, or your meta-framework).</li>
  <li>Pick <strong>one</strong> slow build or flaky test and time-box a fix.</li>
  <li>If you use AI codegen, add or tighten a <strong>checklist</strong> for security and tests on generated PRs.</li>
</ul>
<p>This briefing is a snapshot, not financial or legal advice — verify versions against your own <code>package.json</code> and official docs before major upgrades.</p>
  `.trim();

  await prisma.blogPost.upsert({
    where: { slug: dailyBriefSlug },
    update: {
      title: "React & JavaScript: Ecosystem Briefing",
      excerpt:
        "Faster tooling (Vite, Next/Turbopack), React patterns beyond useEffect, and shipping AI features safely in React apps.",
      content: dailyBriefContent,
      imageUrl: dailyBriefHeroImage,
      additionalImages: dailyBriefAdditionalImages,
      publishedAt: dailyBriefPublishedAt,
    },
    create: {
      title: "React & JavaScript: Ecosystem Briefing",
      slug: dailyBriefSlug,
      excerpt:
        "Faster tooling (Vite, Next/Turbopack), React patterns beyond useEffect, and shipping AI features safely in React apps.",
      content: dailyBriefContent,
      imageUrl: dailyBriefHeroImage,
      additionalImages: dailyBriefAdditionalImages,
      author: "Amar Patil",
      publishedAt: dailyBriefPublishedAt,
    },
  });
  console.log("Created blog post: React & JavaScript ecosystem briefing");

  // Blog: today's ReactJS + Node.js tech news
  const reactNodeTodaySlug = "react-nodejs-tech-news-2026-04-30";
  const reactNodeTodayPublishedAt = new Date("2026-04-30");
  const reactNodeTodayHeroImage =
    "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&q=80";
  const reactNodeTodayAdditionalImages = [
    "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&q=80",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80",
  ];
  const reactNodeTodayContent = `
<p>Today’s developer conversation is centered on one practical goal: build faster with <strong>React</strong> on the frontend and <strong>Node.js</strong> on the backend while keeping apps stable, secure, and easy to scale.</p>
{{IMAGE_0}}
<h3>1. React teams are doubling down on performance-first UX</h3>
<p>React projects are prioritizing lean bundles, route-level code splitting, and smarter data loading patterns. Teams are reducing unnecessary client-side effects and moving more heavy work to server boundaries where possible.</p>
<p><strong>Why it matters:</strong> Faster first load and better Core Web Vitals directly improve user retention and conversion.</p>
<h3>2. Node.js backend focus: API reliability and observability</h3>
<p>Node.js services continue to grow in event-driven and API-heavy workloads. Teams are standardizing request validation, structured logging, and tracing to cut incident resolution time.</p>
<p><strong>Why it matters:</strong> Better observability means quicker debugging, fewer production surprises, and more predictable releases.</p>
{{IMAGE_1}}
<h3>3. Full-stack TypeScript is the default for many teams</h3>
<p>Across React + Node.js stacks, end-to-end typing with TypeScript, schema validation, and shared contracts is becoming the normal approach for reducing integration bugs between frontend and backend.</p>
<h3>4. AI-assisted development is now workflow, not experiment</h3>
<p>Developers are using AI coding assistants for boilerplate, test scaffolding, and refactors, but still enforcing human review for architecture, security-sensitive logic, and release decisions.</p>
{{IMAGE_2}}
<h3>5. Practical checklist for this week</h3>
<ul>
  <li>Audit one React page for render performance and bundle size.</li>
  <li>Add request validation and consistent error responses in one Node.js API route.</li>
  <li>Introduce or tighten shared TypeScript types between client and server.</li>
  <li>Track one reliability metric (error rate, p95 latency, or failed deploys) in CI/CD.</li>
</ul>
<p>React + Node.js remains one of the most productive combinations in 2026. Teams that balance shipping speed with strong engineering guardrails are seeing the biggest gains.</p>
  `.trim();

  await prisma.blogPost.upsert({
    where: { slug: reactNodeTodaySlug },
    update: {
      title: "Today in Tech: ReactJS + Node.js Trends Developers Should Watch",
      excerpt:
        "A concise daily briefing on current ReactJS and Node.js priorities: performance, observability, full-stack TypeScript, and practical AI-assisted delivery.",
      content: reactNodeTodayContent,
      imageUrl: reactNodeTodayHeroImage,
      additionalImages: reactNodeTodayAdditionalImages,
      publishedAt: reactNodeTodayPublishedAt,
    },
    create: {
      title: "Today in Tech: ReactJS + Node.js Trends Developers Should Watch",
      slug: reactNodeTodaySlug,
      excerpt:
        "A concise daily briefing on current ReactJS and Node.js priorities: performance, observability, full-stack TypeScript, and practical AI-assisted delivery.",
      content: reactNodeTodayContent,
      imageUrl: reactNodeTodayHeroImage,
      additionalImages: reactNodeTodayAdditionalImages,
      author: "Amar Patil",
      publishedAt: reactNodeTodayPublishedAt,
    },
  });
  console.log("Created blog post: Today in Tech (ReactJS + Node.js)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
