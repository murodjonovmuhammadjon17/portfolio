import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { Section } from "@/components/ui/Section";
import { InfoCard } from "@/components/ui/InfoCard";
import { Facts } from "@/components/ui/Facts";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { WipCard } from "@/components/cards/WipCard";
import { getAllProjects } from "@/lib/content/projects";
import { home } from "@/lib/content/home";
import { getSiteSettings } from "@/lib/content/settings";

const num = (i: number) => String(i + 1).padStart(2, "0");

export default async function HomePage() {
  const projects = await getAllProjects();
  const selected = projects.filter((p) => p.featured);
  const settings = await getSiteSettings();

  const contactLinks = [
    { label: "Email", href: settings.links.email },
    { label: "LinkedIn", href: settings.links.linkedin },
    { label: "Telegram", href: settings.links.telegram },
    { label: "Download CV", href: settings.links.cv },
  ].filter((l) => l.href);

  // The dashed card shows only where the grid row would be incomplete:
  // 2 columns (600-899px) and 3 columns (900px and wider).
  const n = selected.length;
  const done = selected.filter((p) => p.caseStudySlug).length;
  const workIntro = `${n} ${n === 1 ? "project" : "projects"}, from research to interface. ${
    done === n
      ? "Open one to read the case."
      : `${done} with a full case study, the rest are coming.`
  }`;
  const show2 = n % 2 !== 0;
  const show3 = n % 3 !== 0;
  const wide3 = (3 - (n % 3)) % 3 > 1;
  const wipVisibility = [
    "hidden",
    show2 ? "min-[600px]:flex" : "",
    show3 ? "min-[900px]:flex" : "min-[900px]:hidden",
    wide3 ? "min-[900px]:col-span-2" : "",
  ].join(" ");

  return (
    <>
      <section className="px-5 pt-[22px] md:px-10">
        <div className="grid items-end gap-[30px] md:grid-cols-[1.25fr_1fr]">
          <div>
            <h1 className="text-[clamp(26px,4.6vw,46px)] font-extrabold italic leading-[1.08] tracking-[-0.025em]">
              {home.hero.headline}{" "}
              <span className="text-[#5c5a52]">{home.hero.accent}</span>
            </h1>
            <div className="mb-3.5 mt-[26px] flex flex-wrap gap-2.5">
              <Button href="/#work">View projects</Button>
              <Button href="/#contact" variant="outline">
                Contact
              </Button>
            </div>
            <p className="mb-7 inline-flex items-center gap-2 rounded-pill bg-surface px-3 py-1.5 text-[13px] text-ink">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#2F9E5B]"
              />
              {home.hero.status}
            </p>
          </div>
          <Image
            src="/img/avatarfoto.png"
            alt="Muhammad Murodjonov"
            width={4347}
            height={4769}
            priority
            sizes="300px"
            className="h-auto w-[min(100%,300px)] justify-self-end"
          />
        </div>
      </section>

      <Section
        id="work"
        title="Selected work"
        intro={workIntro}
      >
        <div className="grid grid-cols-1 gap-4 min-[600px]:grid-cols-2 min-[900px]:grid-cols-3">
          {selected.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
          {n > 0 && (
            <WipCard
              number={n + 1}
              email={settings.links.email}
              wide={wide3}
              className={wipVisibility}
            />
          )}
        </div>
      </Section>

      <Section
        id="what-i-do"
        title="What I do"
        intro="Four areas I work in, from the first sketch to a design system developers can use."
      >
        <div className="grid gap-3.5 min-[700px]:grid-cols-2">
          {home.whatIDo.map((item, i) => (
            <InfoCard
              key={item.title}
              kicker={num(i)}
              title={item.title}
              text={item.text}
            />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted">Tools</span>
          {home.tools.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </Section>

      <Section
        id="how-i-work"
        title="How I work"
        intro="A simple loop I repeat on every project."
      >
        <div className="grid gap-3.5 min-[700px]:grid-cols-4">
          {home.howIWork.map((step, i) => (
            <InfoCard
              key={step.title}
              kicker={num(i)}
              title={step.title}
              text={step.text}
            />
          ))}
        </div>
      </Section>

      <Section id="about" title="About">
        <div className="grid items-center gap-8 md:grid-cols-[1fr_minmax(0,400px)]">
          <div>
            <p className="max-w-xl text-lg">{home.about.text}</p>
            <div className="mt-6">
              <Facts
                items={[
                  { label: "Education", value: home.about.education },
                  { label: "Study", value: home.about.study },
                ]}
              />
            </div>
          </div>
          <Image
            src="/img/site-my-foto-1.png"
            alt="Muhammad presenting a project"
            width={1647}
            height={1194}
            sizes="(min-width: 768px) 400px, 100vw"
            className="h-auto w-full"
          />
        </div>
      </Section>

      <Section
        id="contact"
        title="Contact"
        intro="Open to internships in UX/UI and product design."
      >
        {contactLinks.length > 0 && (
          <div className="flex flex-wrap gap-2.5">
            {contactLinks.map((l, i) => (
              <Button
                key={l.label}
                href={l.href}
                variant={i === 0 ? "primary" : "outline"}
              >
                {l.label}
              </Button>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}