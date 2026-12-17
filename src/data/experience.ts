// Jobs follow the résumé.

export type Role = {
  title: string;
  dates: string;
  bullets: string[];
  tech: string[];
};

export type Job = {
  company: string;
  roles: Role[];
};

export type Project = {
  slug: string;
  name: string;
  /** Screenshot for the card and case study; leave out if there isn't one */
  image?: string;
  /** One-line summary for the card */
  description: string;
  tech: string[];
  siteUrl?: string;
  githubUrl?: string;
  // Case study (work/$slug page)
  role: string;
  problem: string;
  approach: string[];
  architecture: string[];
  outcome: string[];
  evals?: string[];
};

export const jobs: Job[] = [
  {
    company: "Epsilon",
    roles: [
      {
        title: "Publisher Integration Engineer",
        dates: "Apr 2022 – Present",
        bullets: [
          "Integrated and supported dozens of publishers and exchanges in Epsilon's ad serving system, monitoring and debugging its components in production.",
          "Co-authored a Jira automation tool that auto-pulls troubleshooting data across a standing queue of 100+ partner-team tickets, saving 10–20 minutes per ticket by replacing manual fresh-data pulls.",
          "Built a lit-html browser extension that unifies the team's tools in one hub, and migrated legacy utilities into it, including an ad-placement monitor that signals when an ad fills a placement on a page, and a JSON decoder.",
          "Wrote SQL across PostgreSQL, Greenplum and Databricks for pulling and joining data, plus Python scripts for parsing and formatting CSVs.",
          "Wrote the team's standard troubleshooting procedures and reference documentation.",
        ],
        tech: [
          "JavaScript",
          "Python",
          "Node.js",
          "Express",
          "SQL",
          "PostgreSQL",
          "Greenplum",
          "Databricks",
          "lit-html",
          "Jira API",
        ],
      },
    ],
  },
  {
    company: "GoDaddy",
    roles: [
      {
        title: "Software Developer Intern",
        dates: "Apr 2020 – Aug 2020",
        bullets: [
          "Built front-end and back-end features with React, Express and JavaScript.",
          "Unit tested with Jest, tested React components in Storybook and published packages.",
        ],
        tech: ["React", "JavaScript", "Express", "Jest", "Storybook"],
      },
    ],
  },
  {
    company: "Forbes",
    roles: [
      {
        title: "Frontend Web Developer Intern",
        dates: "Dec 2018 – May 2019",
        bullets: [
          "Built features for Forbes's CMS in Angular, with Quill.js for rich text editing.",
          "Unit tested Angular components and services with Jasmine.",
          "Designed and built an internal app with Gatsby, React and Node.js.",
        ],
        tech: ["Angular", "JavaScript", "Sass", "Jasmine", "Gatsby", "React"],
      },
    ],
  },
];

export const projects: Project[] = [
  {
    slug: "tickethub",
    name: "Tickethub",
    description:
      "Agentic support-ticket triage that uses LLM tool calling and an event-driven worker queue to act across HubSpot, Slack and Linear.",
    // TODO: add links and outcomes once it ships
    tech: [
      "TypeScript",
      "Next.js",
      "Claude API",
      "Tailwind CSS",
      "PostgreSQL",
      "Drizzle",
      "HubSpot API",
      "Slack API",
      "Linear API",
    ],
    role: "Design and build. In progress.",
    problem:
      "Triaging support tickets by hand is slow: each one needs context gathered, an owner chosen and follow-up work done in several tools.",
    approach: [
      "An LLM decides what each ticket needs and acts through tool calls: enriching it with context, routing it and taking follow-up actions.",
      "Tools cover HubSpot, Slack and Linear, so the same loop can update the CRM, notify the team and open issues.",
      "High-risk actions wait for a human to approve them instead of running automatically.",
    ],
    architecture: [
      "Event-driven: incoming ticket events go onto a worker queue, and workers run the tool-calling loop, so the system stays responsive under bursts.",
      "Integrations with HubSpot (CRM), Slack (team chat) and Linear (issue tracking).",
      "An approval gate in front of every high-risk action.",
    ],
    outcome: [
      "Still in progress, so there are no results to share yet. The goal is the full agentic loop — enrich, decide, act — with a person in control of the risky steps.",
    ],
  },
  {
    slug: "this-portfolio",
    name: "This Portfolio",
    description:
      'A JRPG-style portfolio with a Claude-powered "Ask me" Q&A in the dialogue box.',
    tech: [
      "TanStack Start",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Claude API",
      "Evals",
      "Vitest",
      "Netlify",
    ],
    githubUrl: "https://github.com/blackinferno1000/portfolio",
    role: "Design and build.",
    problem:
      "Portfolios are skimmed in seconds. I wanted one that's memorable, quick to scan, and shows full-stack and AI work rather than just listing it.",
    approach: [
      "Menu-style UI: every section explains itself in a typewriter dialogue box on hover, tap, focus or arrow keys.",
      '"Ask me": questions stream back from a server route that grounds Claude in the site\'s own data.',
      "The narrator may connect facts but never invent them, and hands questions only Sean can answer (salary, start date) to LinkedIn.",
      "Strict TypeScript, tests and CI on every push.",
    ],
    architecture: [
      "TanStack Start with SSR on Netlify Functions; content lives in typed data modules.",
      "/api/ask server route: validation, per-IP and site-wide rate limits, prompt-cached system context, streamed response.",
      "Claude Haiku 5.5 at high effort reasons in hidden thinking; only the answer streams to the visitor.",
      "Skill years are computed in code from start dates, so estimates never go stale.",
      "Accessible by default: keyboard navigation, aria-live dialogue, reduced-motion support.",
    ],
    outcome: [
      "Live at seanlightfoot.com; pages load in under 0.2 seconds.",
      "Unit tests, type checks, formatting and a production build run in CI on every push.",
      "Paid AI calls are bounded by per-IP and site-wide rate limits.",
      "The site itself is the demo — try asking the dialogue box a question.",
    ],
    evals: [
      "A 15-question eval sends real questions through the answer route and checks each reply for facts, year estimates, LinkedIn handoffs and plain wording.",
      "Includes adversarial cases: skills he doesn't have, salary and a prompt injection, which must be declined or handed off without inventing anything.",
      "Run on demand before prompt or data changes, since it calls the API; each of the prompt's rules was tuned against real answers that broke it.",
    ],
  },
];
