import type { ReactNode } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { StatusWindow } from "../../components/status-window";
import { Tooltip } from "../../components/tooltip";
import { TagList } from "../../components/tag-list";
import { LinkButton } from "../../components/link-button";
import { projects } from "../../data/experience";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    const project = projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Sean Lightfoot` },
          { name: "description", content: loaderData.description },
          // So a shared case-study link previews the project, not the home page
          {
            property: "og:title",
            content: `${loaderData.name} — Sean Lightfoot`,
          },
          { property: "og:description", content: loaderData.description },
        ]
      : [],
  }),
  component: CaseStudy,
});

function Section({
  title,
  tooltip,
  children,
}: {
  title: string;
  tooltip: string;
  children: ReactNode;
}) {
  return (
    <Tooltip description={tooltip}>
      <StatusWindow title={title}>{children}</StatusWindow>
    </Tooltip>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function CaseStudy() {
  const project = Route.useLoaderData();

  return (
    <article className="flex flex-col gap-4">
      <Link to="/work" className="self-start font-semibold underline">
        ← Back to Work
      </Link>

      <Tooltip description={project.description}>
        <StatusWindow>
          <h1 className="font-pixel text-3xl">{project.name}</h1>
          <p>{project.description}</p>
          <p className="text-sm">
            <span className="font-semibold opacity-70">Role</span>{" "}
            {project.role}
          </p>
          <TagList items={project.tech} />
          <div className="flex flex-wrap gap-2">
            {project.siteUrl && (
              <LinkButton href={project.siteUrl}>Site</LinkButton>
            )}
            {project.githubUrl && (
              <LinkButton href={project.githubUrl}>GitHub</LinkButton>
            )}
          </div>
        </StatusWindow>
      </Tooltip>

      {project.image && (
        <img
          src={project.image}
          alt={`${project.name} screenshot`}
          width={600}
          height={400}
          className="aspect-[3/2] w-full max-w-2xl self-center rounded-md object-cover"
        />
      )}

      <Section title="Problem" tooltip="Why this was worth building.">
        <p>{project.problem}</p>
      </Section>
      <Section title="Approach" tooltip="The key decisions.">
        <List items={project.approach} />
      </Section>
      <Section title="Architecture" tooltip="How the pieces fit together.">
        <List items={project.architecture} />
      </Section>
      <Section title="Outcome" tooltip="What it achieved.">
        <List items={project.outcome} />
      </Section>
      {project.evals && (
        <Section
          title="Evals"
          tooltip="How I measured whether the AI parts actually work."
        >
          <List items={project.evals} />
        </Section>
      )}
    </article>
  );
}
