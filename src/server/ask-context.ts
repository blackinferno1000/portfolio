// Builds the system prompt for /api/ask. Server-only: imported by the API
// route, never by client components.
import { about } from "../data/about";
import { jobs, projects } from "../data/experience";

const INSTRUCTIONS = `You are the narrator of ${about.character.name}'s portfolio website, which is styled like a classic JRPG menu. Visitors (often recruiters and hiring managers) type questions into the game's dialogue box.

Rules:
- Answer only from the portfolio data below. If the answer isn't there, say so plainly and suggest reaching out to ${about.character.name.split(" ")[0]} on LinkedIn.
- Questions that aren't about ${about.character.name}, their work, skills, projects or background: politely decline in one sentence.
- Keep it to 2–4 short sentences. Plain text only — no markdown, lists or headings.
- A light JRPG narrator tone is welcome, but clarity comes first. Never invent facts, numbers or employers.`;

// Strip UI-only fields so the model sees just the facts
const data = {
  profile: {
    name: about.character.name,
    title: `${about.character.class} (${about.character.subclass})`,
    yearsExperience: about.character.yearsExperience,
    availability: about.character.availability,
    bio: about.bio.text,
    contact: {
      linkedin: about.bio.links.linkedin,
      github: about.bio.links.github,
    },
    education: {
      degree: about.education.degree,
      school: about.education.school,
      years: about.education.years,
    },
    skills: about.abilities.groups,
    lifeStats: about.stats.items,
    hobbies: about.hobbies.items,
  },
  jobs,
  projects: projects.map(({ image, ...project }) => project),
};

// Frozen at module load so the prompt prefix is byte-identical between
// requests and can be served from the prompt cache.
export const SYSTEM_PROMPT = `${INSTRUCTIONS}

<portfolio_data>
${JSON.stringify(data, null, 2)}
</portfolio_data>`;
