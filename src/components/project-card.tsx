import { Link } from "@tanstack/react-router";
import type { Project } from "../data/experience";
import { Tooltip } from "./tooltip";
import { LinkButton } from "./link-button";
import { TagList } from "./tag-list";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Tooltip
      description={project.description}
      className="flex flex-col gap-3 rounded-md bg-ink/10 p-4"
    >
      <h3 className="font-pixel text-xl">{project.name}</h3>
      {project.image && (
        <img
          src={project.image}
          alt={`${project.name} screenshot`}
          width={600}
          height={400}
          loading="lazy"
          className="aspect-[3/2] w-full rounded-md object-cover"
        />
      )}
      <p className="text-sm">{project.description}</p>
      <TagList items={project.tech} />
      <div className="flex flex-wrap gap-2">
        <Link
          to="/work/$slug"
          params={{ slug: project.slug }}
          className="button"
        >
          Case study
        </Link>
        {project.siteUrl && (
          <LinkButton href={project.siteUrl}>Site</LinkButton>
        )}
        {project.githubUrl && (
          <LinkButton href={project.githubUrl}>GitHub</LinkButton>
        )}
      </div>
    </Tooltip>
  );
}
