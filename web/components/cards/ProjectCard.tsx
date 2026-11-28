import type { Project } from "@/types/content";
import { Tag } from "@/components/ui/Tag";
import { CoverImage } from "@/components/ui/CoverImage";
import { CaseLink } from "@/components/cards/CaseLink";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative flex h-full flex-col gap-2 rounded-md border border-line bg-surface px-3 pb-[18px] pt-3 transition duration-300 hover:shadow-[0_14px_28px_rgba(70,50,10,.16)] motion-safe:hover:-translate-y-1">
      <div data-cover>
        <CoverImage
          src={project.coverImage?.src}
          alt={project.coverImage?.alt ?? ""}
          label="Cover image"
          aspect="aspect-[1.45]"
          sizes="(min-width: 900px) 320px, (min-width: 600px) 45vw, 100vw"
        />
      </div>
      <div className="flex flex-wrap gap-[5px]">
        {project.categories.map((c) => (
          <Tag key={c} small>
            {c}
          </Tag>
        ))}
      </div>
      <h3 className="px-1 font-serif text-[17px] font-medium leading-[1.15]">
        <CaseLink
          href={`/projects/${project.slug}`}
          slug={project.slug}
          className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-accent"
        >
          {project.title}
        </CaseLink>
      </h3>
      <p className="flex-1 px-1 text-xs text-muted">
        {project.shortDescription}
      </p>
      <p className="px-1 pt-1.5 text-xs font-semibold text-accent">
        {project.caseStudySlug ? (
          <>
            View case study{" "}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-300 motion-safe:group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </>
        ) : (
          "Case study soon"
        )}
      </p>
    </article>
  );
}