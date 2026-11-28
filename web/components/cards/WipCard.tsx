import { Tag } from "@/components/ui/Tag";

export function WipCard({
  number,
  email,
  wide = false,
  className = "",
}: {
  number: number;
  email?: string;
  wide?: boolean;
  className?: string;
}) {
  return (
    <article
      className={`flex-col gap-2 rounded-md border border-dashed border-line px-3 pb-[18px] pt-3 ${className}`}
      style={{
        background:
          "repeating-linear-gradient(0deg, transparent 0 23px, rgba(154,114,38,.07) 23px 24px), repeating-linear-gradient(90deg, transparent 0 23px, rgba(154,114,38,.07) 23px 24px), #fffdf6",
      }}
    >
      <div
        aria-hidden="true"
        className={`relative overflow-hidden rounded-sm border-[1.5px] border-dashed border-[#c9b27a] ${
          wide ? "aspect-[1.45] min-[900px]:aspect-[2.9]" : "aspect-[1.45]"
        }`}
      >
        <b
          className="wf-bar"
          style={{ left: "8%", top: "14%", width: "34%", height: "16%" }}
        />
        <b
          className="wf-bar"
          style={{
            left: "8%",
            top: "38%",
            width: "58%",
            height: "12%",
            animationDelay: ".6s",
          }}
        />
        <b
          className="wf-bar"
          style={{
            left: "8%",
            top: "58%",
            width: "44%",
            height: "12%",
            animationDelay: "1.2s",
          }}
        />
        <b
          className="wf-bar"
          style={{
            right: "8%",
            bottom: "12%",
            width: "22%",
            height: "20%",
            borderRadius: "99px",
            background: "var(--color-highlight)",
            animationDelay: "1.8s",
          }}
        />
      </div>
      <div className="flex flex-wrap gap-[5px]">
        <Tag small>{`Case ${String(number).padStart(2, "0")}`}</Tag>
        <Tag small>In the sketchbook</Tag>
      </div>
      <h3 className="caret px-1 font-serif text-[17px] font-medium leading-[1.15]">
        Next case is being drawn
      </h3>
      <p className="flex-1 px-1 text-xs text-muted">
        Wireframes are on the desk right now. Check back soon, or tell me what
        you would like to see.
      </p>
      {email && (
        <p className="px-1 pt-1.5 text-xs font-semibold text-accent">
          <a href={email} className="underline underline-offset-[3px]">
            Got a project in mind? Say hi &rarr;
          </a>
        </p>
      )}
    </article>
  );
}