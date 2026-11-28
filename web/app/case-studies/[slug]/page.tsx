import { notFound, permanentRedirect } from "next/navigation";
import {
  getAllCaseStudies,
  getCaseStudyBySlug,
} from "@/lib/content/caseStudies";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const cases = await getAllCaseStudies();
  return cases.map((c) => ({ slug: c.slug }));
}

export default async function CaseStudyRedirect({ params }: Props) {
  const { slug } = await params;
  const cs = await getCaseStudyBySlug(slug);
  if (!cs) notFound();
  permanentRedirect(`/projects/${cs.projectSlug}`);
}