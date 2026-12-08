import type { Job } from "../data/experience";
import { Tooltip } from "./tooltip";
import { TagList } from "./tag-list";

export function JobCard({ job }: { job: Job }) {
  return (
    <Tooltip
      description={`${job.company}: ${job.roles[0].title}`}
      className="flex flex-col gap-3 rounded-md bg-ink/10 p-4"
    >
      <h3 className="text-xl font-bold">{job.company}</h3>
      {job.roles.map((role) => (
        <section key={role.title} className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <h4 className="font-semibold">{role.title}</h4>
            <span className="text-sm opacity-75">{role.dates}</span>
          </div>
          <ul className="list-disc pl-5 text-sm">
            {role.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <TagList items={role.tech} />
        </section>
      ))}
    </Tooltip>
  );
}
