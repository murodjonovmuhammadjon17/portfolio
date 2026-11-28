type Props = { kicker: string; title: string; text: string };

export function InfoCard({ kicker, title, text }: Props) {
  return (
    <div className="rounded-sm border border-line bg-surface px-[18px] pb-5 pt-[18px]">
      <p className="text-[11px] text-accent">{kicker}</p>
      <h3 className="mb-1.5 mt-2 font-serif text-base font-medium leading-[1.15]">
        {title}
      </h3>
      <p className="text-[12.5px] text-muted">{text}</p>
    </div>
  );
}