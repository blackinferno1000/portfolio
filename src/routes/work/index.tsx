import { createFileRoute } from "@tanstack/react-router";
import { StatusWindow } from "../../components/status-window";
import { JobCard } from "../../components/job-card";
import { ProjectCard } from "../../components/project-card";
import { jobs, projects } from "../../data/experience";

export const Route = createFileRoute("/work/")({
  component: Work,
});

// Projects first: they're the strongest evidence, so they lead on mobile too
function Work() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="sr-only">Work</h1>
      <StatusWindow title="Projects">
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </StatusWindow>
      <StatusWindow title="Jobs">
        {jobs.map((job) => (
          <JobCard key={job.company} job={job} />
        ))}
      </StatusWindow>
    </div>
  );
}
