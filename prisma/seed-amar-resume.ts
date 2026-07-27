/**
 */

import { randomUUID } from 'crypto';
import { PrismaClient } from '@prisma/client';
import type { ResumeSchema } from '@pm-portfolio/shared';

const prisma = new PrismaClient();

const PROFESSIONAL_SUMMARY = `Result-oriented Front-end Developer, Team Lead, and Project Manager with 6+ years of experience delivering secure websites, web applications, and eCommerce platforms. Proven in leading teams, managing end-to-end project delivery, and translating business requirements into scalable technical solutions. Strong at cross-functional coordination, on-time delivery, and maintaining high quality standards. Seeking a Team Lead / Project Manager role to drive efficient web development and business impact.`;

const resumeData = {
  profile: {
    fullName: 'Amar Kumar Patil',
    title: 'Front-end Developer | Team Lead / Project Manager',
    tagline: 'Front-end Developer, Team Lead, and Project Manager delivering secure websites, web applications, and eCommerce platforms.',
    bio: PROFESSIONAL_SUMMARY,
    email: 'amarpatil798@gmail.com',
    phone: '+91 8123627508',
    location: 'Bangalore, India',
    linkedIn: 'https://www.linkedin.com/in/amar-patil-1a285a172/',
    github: 'https://github.com/amarpatil008008',
    metrics: { 
      projects: 20, 
      experience: '6+ years',
      teamVelocity: '22% increase',
      deploymentCycle: '40% reduction',
      enterpriseTransformations: 3,
      teamSize: '5-15 members',
      onTimeDelivery: '95%+'
    },
  },
  experience: {
    company: 'Zerozilla Infotech Private Limited',
    role: 'Team Lead / Project Manager',
    period: 'December 2018 – Present',
    description:
      'Team Lead / Project Manager responsible for leading cross-functional teams, managing end-to-end project delivery, and ensuring secure, high-quality web applications and eCommerce platforms.',
    achievements: [
      {
        text: 'Led and managed cross-functional teams to deliver 20+ web and eCommerce projects across diverse domains.',
        metric: '20+ projects',
      },
      {
        text: 'Planned and executed end-to-end project lifecycles, including requirement analysis, task breakdown, timelines, and delivery.',
        metric: 'End-to-end delivery',
      },
      {
        text: 'Acted as primary point of contact for clients, ensuring clear communication, requirement alignment, and stakeholder satisfaction.',
        metric: 'Client ownership',
      },
      {
        text: 'Oversaw frontend development using Next.js, React.js, and AngularJS, ensuring performance, security, and scalability.',
        metric: 'Next.js, React.js, AngularJS',
      },
      {
        text: 'Coordinated with designers, backend developers, and QA teams to maintain high-quality standards and on-time releases.',
        metric: 'Cross-functional coordination',
      },
      {
        text: 'Conducted code reviews, mentored team members, and enforced best practices in development and documentation.',
        metric: 'Mentorship & best practices',
      },
      {
        text: 'Managed project tracking and reporting using tools like Jira and Plane, ensuring transparency and accountability.',
        metric: 'Project tracking & reporting',
      },
    ],
  },
  projects: [
    { 
      title: 'Enterprise E-Commerce Platform Modernization', 
      client: 'Fortune 500 Retail Enterprise', 
      period: '2022 – 2023', 
      technologies: 'Next.js, React.js, TypeScript, CI/CD, Microservices', 
      responsibilities: 'Program Lead & Front-End Architect', 
      problem: 'Legacy e-commerce platform causing 40% longer release cycles and frequent production outages affecting 2M users.', 
      approach: 'Migrated to modular React-based architecture, implemented CI/CD pipelines, introduced Agile Scrum framework, reduced technical debt backlog, improved stakeholder reporting cadence.', 
      results: 'Reduced deployment cycle by 40%, increased sprint predictability by 30%, reduced production incidents by 35%, improved team velocity by 22%.' 
    },
    { 
      title: 'CKYCRR Compliance Portal', 
      client: 'Compliance Enterprise', 
      period: '2018 – Present', 
      technologies: 'Next.js, JavaScript, TypeScript, API Integration', 
      responsibilities: 'Front-End Lead & Program Manager', 
      problem: 'Legacy compliance portal causing manual processes and delayed CKYC registration workflows.', 
      approach: 'Led frontend development, managed and mentored UI team, implemented modular architecture, integrated APIs, established CI/CD pipelines.', 
      results: 'High-quality user interfaces delivered on time, improved registration processing time by 50%, zero critical bugs in production.' 
    },
    { 
      title: 'LegrandAv Order Management Platform', 
      client: 'LegrandAv', 
      period: '2021 – Present', 
      technologies: 'Next.js, Node.js, Microservices, API Integration', 
      responsibilities: 'Front-End Architect & Program Lead', 
      problem: 'Manual order management processes causing delays in quote generation and bid processing for AV solutions.', 
      approach: 'Designed and developed scalable order management section, implemented microservices architecture, mentored team, established agile processes.', 
      results: 'Order quotes and bids section delivered, reduced quote generation time by 60%, improved team collaboration.' 
    },
    { 
      title: 'Talisma Social Media Marketing Platform', 
      client: 'Talisma', 
      period: '2020 – Present', 
      technologies: 'Next.js, Node.js, Microservices, Monitoring & Diagnostics', 
      responsibilities: 'Program Lead & Front-End Architect', 
      problem: 'Social media marketing tool lacked automation and performance analysis capabilities, causing manual management overhead.', 
      approach: 'Supervised team, designed UI/UX, developed scalable website architecture, implemented CMS, integrated M&D module for real-time monitoring.', 
      results: 'Marketing tool with M&D delivered, automated 70% of manual processes, improved performance tracking by 45%.' 
    },
    { 
      title: 'Medicodio AI-Powered Medical Coding Platform', 
      client: 'Medicodio', 
      period: '2021 – Present', 
      technologies: 'Next.js, Node.js, Microservices, AI/ML Integration', 
      responsibilities: 'Front-End Lead & Program Manager', 
      problem: 'Manual medical coding processes causing delays and errors in code search and classification.', 
      approach: 'Supervised front-end team, developed AI-powered search interface, integrated ML/RPA/NLP capabilities, implemented CMS for content management.', 
      results: 'Medical coder search platform delivered, reduced coding time by 50%, improved accuracy by 35%.' 
    },
    { 
      title: 'Rural Drinking Water Job Portal', 
      client: 'Government Department', 
      period: '2019 – Present', 
      technologies: 'React.js, Node.js, Microservices', 
      responsibilities: 'Program Lead & Front-End Architect', 
      problem: 'Lack of centralized platform connecting job seekers with employers in rural water and sanitation sector.', 
      approach: 'Supervised front-end team, developed scalable job portal, integrated CMS for content management, implemented advanced search and filtering.', 
      results: 'Job portal delivered, connected 10K+ job seekers, improved hiring efficiency by 40%.' 
    },
    { title: 'HRMS Project with Monitoring and Diagnostics (M&D)', client: 'HRMS', period: '2018 – Present', technologies: 'React JS, Node JS, Microservices, M&D', responsibilities: 'Wireframing, UI design, website development, API integration.', problem: 'HR management system with Monitoring and Diagnostics module for performance and reliability.', approach: 'Wireframing, UI design, website development, API integration.', results: 'HRMS with M&D delivered.' },
    { title: 'Elcarreira', client: 'Elcarreira', period: '2018 – Present', technologies: 'React JS, Node.js, Microservices', responsibilities: 'Wireframing, UI design, website development.', problem: 'Employee management system with three modules for admin, manager, and HR.', approach: 'Wireframing, UI design, website development.', results: 'Three-module employee management system delivered.' },
    { title: 'Watchops', client: 'E-commerce', period: '2018 – Present', technologies: 'React JS, Node.js, API Integration', responsibilities: 'React conversion, wireframing, and development.', problem: 'Platform for buying and selling watches.', approach: 'React conversion, wireframing, and development.', results: 'Watch marketplace delivered.' },
    { title: 'Vog', client: 'E-commerce', period: '2018 – Present', technologies: 'React JS, HTML5, Node.js', responsibilities: 'React conversion, wireframing, and development.', problem: 'Beauty product website with online payments.', approach: 'React conversion, wireframing, and development.', results: 'Beauty eCommerce with payments delivered.' },
    { title: 'Green Berry', client: 'E-commerce', period: '2018 – Present', technologies: 'React JS, HTML5, Node.js', responsibilities: 'React conversion, wireframing, and development.', problem: 'Coffee selling platform with payment gateway.', approach: 'React conversion, wireframing, and development.', results: 'Coffee platform with payment gateway delivered.' },
    { title: 'Direct English Training', client: 'Education', period: '2018 – Present', technologies: 'React JS, HTML5, Node.js', responsibilities: 'React conversion, wireframing, and development.', problem: 'Educational platform for courses and enrollment.', approach: 'React conversion, wireframing, and development.', results: 'Course enrollment platform delivered.' },
    { title: 'Alkhaleej Training', client: 'Education', period: '2018 – Present', technologies: 'React JS, HTML5, Node.js', responsibilities: 'React conversion, wireframing, and development.', problem: 'Educational platform for courses and enrollment.', approach: 'React conversion, wireframing, and development.', results: 'Course enrollment platform delivered.' },
    { title: 'Vidya Academics', client: 'Education', period: '2018 – Present', technologies: 'React JS, HTML5, S.Net', responsibilities: 'React conversion, wireframing, and development.', problem: 'Educational platform for courses and quizzes.', approach: 'React conversion, wireframing, and development.', results: 'Courses and quizzes platform delivered.' },
    { title: 'Onfixit', client: 'Services', period: '2018 – Present', technologies: 'React JS, HTML5, Node.js', responsibilities: 'React conversion, wireframing, and development.', problem: 'Service-based platform for service providers and customers.', approach: 'React conversion, wireframing, and development.', results: 'Service platform delivered.' },
    { title: 'Syrow', client: 'Web App', period: '2018 – Present', technologies: 'React JS, HTML5, PHP', responsibilities: 'Conversion plan, wireframing, and website development.', problem: 'A web application with React conversion.', approach: 'Conversion plan, wireframing, and website development.', results: 'React web application delivered.' },
    { title: 'Plukitkerala', client: 'Web App', period: '2018 – Present', technologies: 'React JS, Mockflow, HTML5, Python', responsibilities: 'Requirement gathering, wireframing, and website development.', problem: 'Web application with 3 dashboards for admin, buyer, and seller.', approach: 'Requirement gathering, wireframing, and website development.', results: 'Three-dashboard application delivered.' },
    { title: 'Audiolife', client: 'Web', period: '2018 – Present', technologies: 'HTML, CSS, Bootstrap 3, MS Word', responsibilities: 'Web design, documentation, and implementation.', problem: 'Web-based application for audio-related services.', approach: 'Web design, documentation, and implementation.', results: 'Audio services web app delivered.' },
    { title: 'Panchavati Products', client: 'E-commerce', period: '2018 – Present', technologies: 'React JS, Mock flow, HTML5, PHP', responsibilities: 'Requirement gathering, wireframe creation, website development.', problem: 'Web application for corporate merchandise sales in India.', approach: 'Requirement gathering, wireframe creation, website development.', results: 'Corporate merchandise platform delivered.' },
    { title: 'Trovech Job Portal', client: 'Job Portal', period: '2018 – Present', technologies: 'React JS, Mock flow, HTML5, Python', responsibilities: 'Led client communication, developed the website, and created wireframes.', problem: 'A job portal web application with 5 dashboards for different user roles.', approach: 'Led client communication, developed website, created wireframes.', results: 'Five-dashboard job portal delivered.' },
  ],
  skillGroups: [
    {
      group: 'Frontend & Frameworks',
      items: ['Next.js', 'React.js', 'NodeJS', 'AngularJS', 'JavaScript (ES6+)', 'TypeScript', 'HTML5', 'CSS3', 'jQuery'],
    },
    { group: 'Backend & APIs', items: ['Node.js', 'PHP', 'RESTful APIs', 'API Integration'] },
    { group: 'Tools & Collaboration', items: ['Postman', 'Mockflow', 'Jira', 'Plane', 'MS Word'] },
    { group: 'Cloud, Server & Hosting', items: ['AWS', 'Cloud Server Hosting', 'Linux Hosting'] },
    { group: 'Web & CMS Development', items: ['Web Design', 'Responsive UI Development', 'CMS Development'] },
    {
      group: 'Project & Client Management',
      items: ['Client Requirement Gathering', 'Stakeholder Communication', 'Task Planning', 'Team Coordination'],
    },
  ],
  education: [
    { title: 'BE (EIE)', period: '2018', subtitle: 'Bangalore Institute of Technology', description: 'VTU, Aggregate 62.87%', degree: 'BE (EIE)', institution: 'Bangalore Institute of Technology, VTU', year: '2018', aggregate: '62.87' },
    { title: 'DIPLOMA', period: '2015', subtitle: 'Motichand Lengade Bharatesh Pt. Belagavi', description: 'Department Of Technical Education Bangalore, 68.21%', degree: 'Diploma', institution: 'Motichand Lengade Bharatesh Pt. Belagavi', year: '2015', aggregate: '68.21' },
    { title: '10th', period: '2010', subtitle: 'Shree Vidyalaya Gundwad', description: 'Karnataka Secondary Education, 66.64%', degree: '10th', institution: 'Shree Vidyalaya Gundwad', year: '2010', aggregate: '66.64' },
  ],
  serviceCards: [
    { id: '1', icon: 'delivery', title: 'Scalable Architecture', description: 'Design modular, maintainable front-end systems optimized for long-term scalability and performance.' },
    { id: '2', icon: 'stakeholder', title: 'Delivery Acceleration', description: 'Implement agile frameworks, sprint optimization, and stakeholder alignment to reduce cycle time.' },
    { id: '3', icon: 'risk', title: 'Business-Driven Execution', description: 'Align engineering output with measurable business outcomes, revenue goals, and operational efficiency.' },
    { id: '4', icon: 'execution', title: 'Team Leadership', description: 'Lead cross-functional teams of 5-15 members, fostering collaboration and maintaining 95%+ on-time delivery rate.' },
  ],
};

async function main() {
  console.log("Seeding Amar Kumar Patil full resume data...");

  // 1. Profile
  let profile = await prisma.profile.findFirst();
  const profileData = {
    fullName: resumeData.profile.fullName,
    title: resumeData.profile.title,
    tagline: resumeData.profile.tagline,
    bio: resumeData.profile.bio,
    email: resumeData.profile.email,
    phone: resumeData.profile.phone,
    location: resumeData.profile.location,
    linkedIn: resumeData.profile.linkedIn,
    github: resumeData.profile.github,
    metrics: resumeData.profile.metrics as object,
  };
  if (profile) {
    profile = await prisma.profile.update({
      where: { id: profile.id },
      data: profileData,
    });
    console.log("Updated profile:", profile.fullName);
  } else {
    profile = await prisma.profile.create({
      data: { ...profileData, id: "default-profile" },
    });
    console.log("Created profile:", profile.fullName);
  }

  // 2. Experience (replace all)
  await prisma.experience.deleteMany({});
  await prisma.experience.create({
    data: {
      company: resumeData.experience.company,
      role: resumeData.experience.role,
      period: resumeData.experience.period,
      description: resumeData.experience.description,
      achievements: resumeData.experience.achievements as object,
      sortOrder: 0,
    },
  });
  console.log("Updated experience (1 entry)");

  // 3. Projects (replace all)
  await prisma.project.deleteMany({});
  for (let i = 0; i < resumeData.projects.length; i++) {
    const p = resumeData.projects[i];
    await prisma.project.create({
      data: {
        title: p.title,
        client: p.client,
        period: p.period,
        technologies: p.technologies,
        problem: p.problem,
        approach: p.approach,
        results: p.results,
        sortOrder: i,
      },
    });
  }
  console.log("Updated projects:", resumeData.projects.length);

  // 4. Skills (replace all)
  await prisma.skill.deleteMany({});
  let sortOrder = 0;
  for (const sg of resumeData.skillGroups) {
    for (const name of sg.items) {
      await prisma.skill.create({
        data: {
          group: sg.group,
          name,
          sortOrder: sortOrder++,
          showOnFrontend: true,
        },
      });
    }
  }
  console.log("Updated skills");

  // 5. SiteSection – service cards and education (for home page)
  const educationForSite = resumeData.education.map((e, i) => ({
    id: `e${i + 1}`,
    title: e.title,
    period: e.period,
    subtitle: e.subtitle,
    description: e.description,
  }));
  await prisma.siteSection.upsert({
    where: { id: "serviceCards" },
    update: { content: resumeData.serviceCards as object },
    create: { id: "serviceCards", content: resumeData.serviceCards as object },
  });
  await prisma.siteSection.upsert({
    where: { id: "education" },
    update: { content: educationForSite as object },
    create: { id: "education", content: educationForSite as object },
  });
  console.log("Updated site CMS (serviceCards, education)");

  // 6. Resume version (full resume content)
  const resumeContent: ResumeSchema = {
    summary: PROFESSIONAL_SUMMARY,
    experience: [
      {
        id: randomUUID(),
        company: resumeData.experience.company,
        role: resumeData.experience.role,
        period: resumeData.experience.period,
        bullets: resumeData.experience.achievements,
      },
    ],
    skills: resumeData.skillGroups.map((g) => ({
      id: randomUUID(),
      name: g.group,
      items: g.items,
    })),
    education: resumeData.education.map((e) => ({
      degree: e.degree,
      institution: `${e.subtitle}${e.aggregate ? ` - ${e.aggregate}%` : ""}`,
      year: e.year,
    })),
    certifications: [
      {
        id: randomUUID(),
        name: "Master Node JS & Deno.js, build REST APIs with Node.js, GraphQL APIs, add Authentication, use MongoDB, SQL & much more!",
        issuer: "Udemy",
        date: "2024",
      },
      {
        id: randomUUID(),
        name: "Advanced Prompt Engineering with ChatGPT",
        issuer: "Upgrad Education Private Limited",
        date: "2025-07-13",
      },
    ],
  };

  const user = await prisma.user.findFirst();
  const resumeVersion = await prisma.resumeVersion.create({
    data: {
      content: resumeContent as object,
      createdBy: user?.id ?? undefined,
    },
  });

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
  console.log("Created resume version and set as active");

  // 7. Blog: today's ReactJS + Node.js tech news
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
      author: resumeData.profile.fullName,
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
      author: resumeData.profile.fullName,
      publishedAt: reactNodeTodayPublishedAt,
    },
  });
  console.log("Created blog post: Today in Tech (ReactJS + Node.js)");

  console.log("\nDone! Amar Kumar Patil full resume data seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
