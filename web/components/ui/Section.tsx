import { Reveal } from "@/components/ui/Reveal";

type Props = {
  id?: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
};

export function Section({ id, title, intro, children }: Props) {
  return (
    <section
      id={id}
      className="border-t border-line px-5 py-[42px] md:px-10"
    >
      <Reveal>
        <h2 className="font-serif text-[22px] font-medium leading-[1.15]">
          {title}
        </h2>
        {intro && <p className="mt-1.5 text-[12.5px] text-muted">{intro}</p>}
        <div className="mt-[18px]">{children}</div>
      </Reveal>
    </section>
  );
}