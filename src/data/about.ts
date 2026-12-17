import { yearsSince } from "../lib/years";

// Full-time since April 2022; drives the level and the bio
const careerYears = yearsSince(2022, 4);
// Roughly when each area started; the narrator estimates years from these
const FRONTEND_SINCE = 2019;
const BACKEND_SINCE = 2020;

// Each section's `tooltip` is the flavour line shown in the dialogue box.

export const about = {
  portrait: {
    src: "/profile.jpg",
    tooltip: "That's me.",
  },
  character: {
    name: "Sean Lightfoot",
    class: "Software Engineer",
    subclass: "Full Stack · AI · Integrations",
    yearsExperience: careerYears,
    availability: "Open to Work, including remote roles",
    tooltip: "Level goes up by one every year in the field.",
  },
  stats: {
    tooltip: "Some details about me.",
    items: [
      { name: "Home base", value: "Chicago, IL" },
      { name: "Coffee / day", value: "2 cups" },
      { name: "Albums / year", value: "48" },
      { name: "Days training / week", value: "3" },
    ],
  },
  bio: {
    text: `Full-stack engineer with ${careerYears} years in ad tech at Epsilon, integrating publishers and exchanges and building the internal tools my team runs on. Lately I build agentic systems: LLMs that act across real business tools, with a human in the loop where it matters. Most recently, I've started making games too.`,
    tooltip:
      "Fun fact: I got into code through making small web games, robotics, and Arduino projects.",
    links: {
      linkedin: "https://www.linkedin.com/in/seanlightfoot/",
      github: "https://github.com/blackinferno1000",
    },
  },
  education: {
    degree: "B.Sc. New Media Interactive Development",
    school: "Rochester Institute of Technology",
    years: "2016 – 2021",
    tooltip:
      "My degree covered the fundamentals of computer science with explorations into various mediums where software can be applied.",
  },
  abilities: {
    tooltip:
      "JavaScript and TypeScript end to end is home base. Lately most of my time goes into agentic tools and the plumbing around them.",
    groups: [
      {
        category: "Languages",
        // Each language dates from the area it's used in, except C++
        sinceBySkill: {
          TypeScript: FRONTEND_SINCE,
          JavaScript: FRONTEND_SINCE,
          HTML: FRONTEND_SINCE,
          CSS: FRONTEND_SINCE,
          Python: BACKEND_SINCE,
          SQL: BACKEND_SINCE,
          "C++": 2025,
        },
        items: [
          "TypeScript",
          "JavaScript",
          "Python",
          "SQL",
          "HTML",
          "CSS",
          "C++",
        ],
      },
      {
        category: "Frontend",
        since: FRONTEND_SINCE,
        items: ["React", "Next.js", "React Native", "Expo", "Tailwind CSS"],
      },
      {
        category: "Backend & Data",
        since: BACKEND_SINCE,
        items: [
          "Node.js",
          "Express",
          "PostgreSQL",
          "Greenplum",
          "Databricks",
          "REST",
          "GraphQL",
        ],
      },
      {
        category: "AI / LLM",
        items: [
          "Claude API",
          "Agentic workflows",
          "Tool use",
          "Human-in-the-loop",
          "RAG",
          "Prompt engineering",
          "Evals",
        ],
      },
      {
        category: "Testing & Tooling",
        items: [
          "Git",
          "GitHub Actions",
          "Jest",
          "Vitest",
          "Storybook",
          "Postman",
          "Docker",
        ],
      },
    ],
  },
  hobbies: {
    tooltip: "What I do in my free time.",
    items: [
      {
        name: "Music production",
        description: "Making beats and tracks in my spare time.",
      },
      {
        name: "Muay Thai & lifting",
        description: "Training to stay sharp and switch off from the screen.",
      },
      {
        name: "Hiking",
        description: "Out on the trails when I can.",
      },
      {
        name: "Cooking",
        description: "Trying new recipes and cooking for friends and family.",
      },
      {
        name: "Gaming",
        description:
          "What got me into code, and now into making games of my own.",
      },
    ],
  },
};
