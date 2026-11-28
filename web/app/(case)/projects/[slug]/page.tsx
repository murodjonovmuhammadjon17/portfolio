import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseView } from "@/components/case/CaseView";
import { pageMetadata } from "@/lib/seo";
import { getAllProjects, getProjectBySlug } from "@/lib/content/projects";
import { getCaseStudyBySlug } from "@/lib/content/caseStudies";
import { getCaseTheme } from "@/lib/content/caseThemes";
import { buildChapters } from "@/lib/content/chapters";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const projects = await getAllProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.shortDescription,
    path: `/projects/${project.slug}`,
    image: project.coverImage?.src,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, all] = await Promise.all([
    getProjectBySlug(slug),
    getAllProjects(),
  ]);
  if (!project) notFound();

  const cs = project.caseStudySlug
    ? await getCaseStudyBySlug(project.caseStudySlug)
    : undefined;

  const i = all.findIndex((p) => p.slug === slug);
  const n = all.length;
  const neighbour = (k: number) => {
    const p = all[(k + n) % n];
    return { slug: p.slug, title: p.title, glow: getCaseTheme(p.slug).glow };
  };
  const hasNeighbours = i >= 0 && n > 1;

  return (
    <CaseView
      key={slug}
      slug={slug}
      title={project.title}
      type={project.type}
      subtitle={project.categories.join(" \u00b7 ")}
      index={Math.max(i, 0)}
      total={n}
      theme={getCaseTheme(slug)}
      chapters={buildChapters(project, cs)}
      prev={hasNeighbours ? neighbour(i - 1) : undefined}
      next={hasNeighbours ? neighbour(i + 1) : undefined}
    />
  );
}