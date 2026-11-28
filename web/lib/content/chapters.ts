import type {
  CaseCard,
  CaseStudy,
  Project,
  ProjectImage,
} from "@/types/content";

export type Chapter = {
  id: string;
  label: string; // text on the book spine
  title: string; // heading of the panel
  text?: string;
  facts?: { label: string; value: string }[];
  status?: string;
  cards?: CaseCard[];
  images?: ProjectImage[];
  imageKind?: "phone" | "wide" | "cover";
  link?: { label: string; href: string };
};

const withSrc = (list?: ProjectImage[]) => {
  const l = list?.filter((i) => i.src);
  return l && l.length > 0 ? l : undefined;
};

export function buildChapters(project: Project, cs?: CaseStudy): Chapter[] {
  const facts = [
    { label: "Role", value: project.role },
    { label: "Type", value: project.type },
    { label: "Tools", value: project.tools?.join(", ") },
    { label: "Scope", value: project.scope },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  const prototypeUrl = project.prototypeUrl ?? cs?.prototypeUrl;

  const chapters: Chapter[] = [
    {
      id: "overview",
      label: "Overview",
      title: "Overview",
      text: cs?.overview ?? project.overview ?? project.shortDescription,
      facts: facts.length > 0 ? facts : undefined,
      status: cs ? undefined : "Case study soon",
      link: prototypeUrl
        ? { label: "Open prototype", href: prototypeUrl }
        : undefined,
    },
  ];

  if (project.coverImage?.src) {
    chapters.push({
      id: "featured",
      label: "Featured",
      title: "Featured case",
      text: cs?.summary ?? project.shortDescription,
      images: [project.coverImage],
      imageKind: "cover",
    });
  }

  if (cs) {
    if (cs.problem) {
      chapters.push({
        id: "problem",
        label: "Problem",
        title: "Context and problem",
        text: cs.problem,
      });
    }
    if (cs.goals?.length) {
      chapters.push({
        id: "goals",
        label: "Goals",
        title: "Goals and constraints",
        cards: cs.goals,
      });
    }
    if (cs.users) {
      chapters.push({
        id: "users",
        label: "Users",
        title: "Target users",
        text: cs.users,
      });
    }
    if (cs.research?.length) {
      chapters.push({
        id: "research",
        label: "Research",
        title: "Research and insights",
        cards: cs.research,
      });
    }
    const process = withSrc(cs.process);
    if (process) {
      chapters.push({
        id: "process",
        label: "Process",
        title: "User flow and wireframes",
        images: process,
        imageKind: "wide",
      });
    }
    if (cs.decisions?.length) {
      chapters.push({
        id: "decisions",
        label: "Decisions",
        title: "Design decisions",
        cards: cs.decisions,
      });
    }
    const ds = cs.designSystem;
    if (ds && (ds.text || ds.image?.src)) {
      chapters.push({
        id: "system",
        label: "System",
        title: "Design system",
        text: ds.text,
        images: ds.image?.src ? [ds.image] : undefined,
        imageKind: "wide",
      });
    }
    const finalUI = withSrc(cs.finalUI);
    if (finalUI) {
      chapters.push({
        id: "screens",
        label: "Screens",
        title: "Final UI",
        images: finalUI,
        imageKind: "phone",
      });
    }
    if (cs.outcomes?.length) {
      chapters.push({
        id: "result",
        label: "Result",
        title: "Outcomes and lessons learned",
        cards: cs.outcomes,
      });
    }
  } else {
    if (project.highlights?.length) {
      chapters.push({
        id: "inside",
        label: "Inside",
        title: "What is inside",
        cards: project.highlights.map((h) => ({
          title: h.title,
          text: h.text,
        })),
      });
    }
    const gallery = withSrc(project.gallery);
    if (gallery) {
      chapters.push({
        id: "screens",
        label: "Screens",
        title: "Selected screens",
        images: gallery,
        imageKind: "wide",
      });
    }
  }

  return chapters;
}