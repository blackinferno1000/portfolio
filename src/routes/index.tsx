import { createFileRoute } from "@tanstack/react-router";
import { Tooltip } from "../components/tooltip";
import { StatusWindow } from "../components/status-window";
import { LinkButton } from "../components/link-button";
import { TagList } from "../components/tag-list";
import { about } from "../data/about";

export const Route = createFileRoute("/")({
  component: About,
});

function About() {
  const { portrait, character, stats, bio, education, abilities, hobbies } =
    about;

  return (
    <section className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <StatusWindow>
        <Tooltip description={portrait.tooltip} className="self-center">
          <img
            src={portrait.src}
            alt={character.name}
            width={400}
            height={400}
            className="aspect-square w-full max-w-64 rounded-md object-cover"
          />
        </Tooltip>
        <Tooltip
          description={character.tooltip}
          className="flex flex-col gap-0.5"
        >
          <h1 className="font-pixel text-3xl">{character.name}</h1>
          {/* Label column + value column, so wrapped values stay aligned */}
          <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-sm">
            <dt className="font-semibold opacity-70">Class</dt>
            <dd>{character.class}</dd>
            <dt className="font-semibold opacity-70">Specialty</dt>
            <dd>{character.subclass}</dd>
            <dt className="font-semibold opacity-70">Lv.</dt>
            <dd>{character.yearsExperience} (years of experience)</dd>
          </dl>
        </Tooltip>
        <hr className="border-ink/20" />
        <Tooltip description={stats.tooltip} className="flex flex-col gap-2">
          <h2 className="window-title">Stats</h2>
          <dl className="flex flex-col gap-1 text-sm">
            {stats.items.map((stat) => (
              <div key={stat.name} className="flex justify-between">
                <dt>{stat.name}</dt>
                <dd className="font-semibold tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Tooltip>
        <hr className="border-ink/20" />
        <Tooltip description={hobbies.tooltip} className="flex flex-col gap-2">
          <h2 className="window-title">Hobbies</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {hobbies.items.map((hobby) => (
              <li key={hobby.name}>
                <span className="font-semibold">{hobby.name}</span> —{" "}
                {hobby.description}
              </li>
            ))}
          </ul>
        </Tooltip>
      </StatusWindow>

      <div className="flex flex-col gap-4">
        <Tooltip description={bio.tooltip}>
          <StatusWindow title="Bio">
            <p>{bio.text}</p>
            <div className="flex flex-wrap gap-2">
              <LinkButton href={bio.links.linkedin} primary>
                Connect on LinkedIn
              </LinkButton>
              <LinkButton href={bio.links.github}>GitHub</LinkButton>
            </div>
          </StatusWindow>
        </Tooltip>
        <Tooltip description={education.tooltip}>
          <StatusWindow title="Education">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <h3 className="font-semibold">{education.degree}</h3>
                <span className="text-sm opacity-75">{education.years}</span>
              </div>
              <p className="text-sm">{education.school}</p>
            </div>
          </StatusWindow>
        </Tooltip>
        {/* Grows so the right column matches the character panel's height */}
        <Tooltip
          description={abilities.tooltip}
          className="flex flex-1 flex-col"
        >
          <StatusWindow title="Abilities" className="flex-1">
            {abilities.groups.map((group) => (
              <section key={group.category} className="flex flex-col gap-1">
                <h3 className="text-sm font-semibold">{group.category}</h3>
                <TagList items={group.items} />
              </section>
            ))}
          </StatusWindow>
        </Tooltip>
      </div>
    </section>
  );
}
