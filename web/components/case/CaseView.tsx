"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Chapter } from "@/lib/content/chapters";
import type { CaseTheme } from "@/lib/content/caseThemes";

type Neighbour = { slug: string; title: string; glow: string };
type Box = { left: number; top: number; width: number; height: number };

type Props = {
  slug: string;
  title: string;
  type?: string;
  subtitle?: string;
  index: number;
  total: number;
  theme: CaseTheme;
  chapters: Chapter[];
  prev?: Neighbour;
  next?: Neighbour;
};

const FLIGHT_KEY = "caseFlight";
const DURATION = 950;
const EASE = "cubic-bezier(.7,0,.2,1)";
const ROT = [-4, 0, 5, 0, -6, 3];

const pill =
  "rounded-pill border-[1.5px] border-current bg-transparent px-3 py-[7px] text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current md:px-4 md:py-2 md:text-[13px]";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function CaseView({
  slug,
  title,
  type,
  subtitle,
  index,
  total,
  theme,
  chapters,
  prev,
  next,
}: Props) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const prevBtn = useRef<HTMLButtonElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);

  const [box, setBox] = useState<Box | null>(null);
  const [shown, setShown] = useState(false);
  const [sel, setSel] = useState(0);
  const [panel, setPanel] = useState(0);
  const [vis, setVis] = useState(true);

  // Enter animation: the cover flies from the card (or the new case blooms in).
  useEffect(() => {
    const slotEl = slotRef.current;
    const coverEl = coverRef.current;
    const rootEl = rootRef.current;
    const frameEl = frameRef.current;
    if (!slotEl || !coverEl || !rootEl) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = slotEl.getBoundingClientRect();
    const to: Box = {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
    };
    setBox(to);
    document.getElementById("case-bloom")?.remove();

    let flight: { type?: string; slug?: string; t?: number; rect?: Box } | null =
      null;
    try {
      flight = JSON.parse(window.sessionStorage.getItem(FLIGHT_KEY) ?? "null");
    } catch {
      flight = null;
    }
    const fresh =
      !!flight && typeof flight.t === "number" && Date.now() - flight.t < 6000;

    const anims: Animation[] = [];
    let cancelled = false;

    if (!reduce && fresh && flight?.type === "card" && flight.slug === slug && flight.rect) {
      const frame = (b: Box, radius: string) => ({
        left: `${b.left}px`,
        top: `${b.top}px`,
        width: `${b.width}px`,
        height: `${b.height}px`,
        borderRadius: radius,
      });
      const fly = coverEl.animate([frame(flight.rect, "8px"), frame(to, "10px")], {
        duration: DURATION,
        easing: EASE,
        fill: "forwards",
      });
      const tint = rootEl.animate(
        [{ backgroundColor: "#cfc08a" }, { backgroundColor: theme.glow }],
        { duration: DURATION * 0.6, fill: "backwards" },
      );
      anims.push(fly, tint);
      if (frameEl) {
        anims.push(
          frameEl.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: DURATION * 0.5,
            delay: DURATION * 0.4,
            fill: "backwards",
          }),
        );
      }
      fly.finished
        .then(() => {
          if (cancelled) return;
          fly.cancel();
          window.sessionStorage.removeItem(FLIGHT_KEY);
          setShown(true);
        })
        .catch(() => {});
    } else {
      if (fresh) window.sessionStorage.removeItem(FLIGHT_KEY);
      setShown(true);
    }

    return () => {
      cancelled = true;
      anims.forEach((a) => a.cancel());
    };
  }, [slug, theme.glow]);

  // Keep the cover glued to its slot when the window changes size.
  useEffect(() => {
    const onResize = () => {
      const el = slotRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setBox({ left: r.left, top: r.top, width: r.width, height: r.height });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const back = useCallback(() => router.push("/#work"), [router]);

  const go = useCallback(
    (target: Neighbour | undefined, from: HTMLElement | null) => {
      if (!target || busy.current) return;
      busy.current = true;
      const href = `/projects/${target.slug}`;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce || !from) {
        router.push(href);
        return;
      }
      const r = from.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const el = document.createElement("div");
      el.id = "case-bloom";
      el.style.cssText = `position:fixed;inset:0;z-index:50;pointer-events:none;background:${target.glow}`;
      document.body.appendChild(el);
      const a = el.animate(
        [
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(150vmax at ${x}px ${y}px)` },
        ],
        { duration: DURATION, easing: "ease-in-out", fill: "forwards" },
      );
      window.setTimeout(() => el.remove(), 5000);
      a.finished
        .then(() => {
          try {
            window.sessionStorage.setItem(
              FLIGHT_KEY,
              JSON.stringify({ type: "bloom", t: Date.now() }),
            );
          } catch {
            // optional
          }
          router.push(href);
        })
        .catch(() => {
          el.remove();
          busy.current = false;
        });
    },
    [router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== "Escape" && el?.closest?.('[role="tablist"]')) return;
      if (e.key === "Escape") back();
      else if (e.key === "ArrowRight") go(next, nextBtn.current);
      else if (e.key === "ArrowLeft") go(prev, prevBtn.current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, go, next, prev]);

  const pick = (k: number) => {
    if (k === sel) return;
    setSel(k);
    setVis(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setPanel(k);
        setVis(true);
      },
      reduce ? 0 : 180,
    );
  };

  const onShelfKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tabs = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    );
    const cur = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (cur < 0) return;
    e.preventDefault();
    const k = Math.min(
      tabs.length - 1,
      Math.max(0, cur + (e.key === "ArrowRight" ? 1 : -1)),
    );
    tabs[k]?.focus();
    pick(k);
  };

  const chapter = chapters[panel] ?? chapters[0];
  const fade = `transition duration-500 ${
    shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
  }`;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-10 flex flex-col overflow-hidden"
      style={{ background: theme.glow, color: theme.vk }}
    >
      <header
        className={`flex items-center justify-between gap-3 px-4 py-3 md:px-7 md:py-[18px] ${
          shown ? "opacity-100" : "opacity-0"
        } transition-opacity duration-500`}
      >
        <button type="button" onClick={back} className={pill}>
          &larr; All projects
        </button>
        <span className="hidden text-[13px] md:block">
          {`${pad(index + 1)} / ${pad(total)}`}
        </span>
        <span className="flex gap-2">
          {prev && (
            <button
              ref={prevBtn}
              type="button"
              aria-label="Previous case"
              onClick={() => go(prev, prevBtn.current)}
              className={pill}
            >
              &larr;
            </button>
          )}
          {next && (
            <button
              ref={nextBtn}
              type="button"
              onClick={() => go(next, nextBtn.current)}
              className={pill}
            >
              {`Next: ${next.title} \u2192`}
            </button>
          )}
        </span>
      </header>

      <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] items-start gap-3 overflow-hidden px-[18px] md:grid-cols-[minmax(240px,34%)_1fr] md:grid-rows-none md:items-center md:gap-11 md:px-7 md:pb-7">
        <div
          ref={slotRef}
          className="aspect-[3/4] max-h-[28vh] w-[min(40%,24vh)] justify-self-center md:max-h-[70vh] md:w-[min(100%,44vh)]"
        />
        <div
          className={`min-h-0 self-stretch overflow-y-auto overscroll-contain px-1.5 pb-10 pt-1.5 md:h-full md:self-auto md:pb-[30px] ${fade}`}
        >
          {type && (
            <div className="text-[11px] font-semibold uppercase tracking-[.12em] opacity-70">
              {type}
            </div>
          )}
          <h1 className="mb-2.5 mt-1.5 text-[clamp(34px,5vw,60px)] font-extrabold italic leading-[1.02] tracking-[-0.03em]">
            {title}
          </h1>

          <div
            role="tablist"
            aria-label="Chapters" onKeyDown={onShelfKey}
            className="mt-3 flex items-end gap-1 overflow-x-auto px-1.5 pt-[26px]"
          >
            <span aria-hidden="true" className="m-auto" />
            {chapters.map((c, k) => {
              const active = k === sel;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={c.label}
                  onClick={() => pick(k)}
                  className="relative flex-none rounded-[3px_4px_4px_3px] border-0 transition-[transform,background-color,color] duration-[400ms] ease-[cubic-bezier(.3,1.4,.5,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                  style={{
                    width: 34 + ((k * 5) % 10),
                    height: 128 + ((k * 11) % 22),
                    background: active ? theme.ink : theme.book,
                    color: active ? theme.book : theme.ink,
                    transform: `rotate(${ROT[k % ROT.length]}deg)${
                      active ? " translateY(-18px)" : ""
                    }`,
                    boxShadow:
                      "inset 3px 0 4px rgba(255,255,255,.2), inset -3px 0 5px rgba(0,0,0,.25), 2px 3px 6px rgba(0,0,0,.25)",
                  }}
                >
                  <span className="absolute inset-x-0 inset-y-3 flex rotate-180 items-center justify-center whitespace-nowrap font-serif text-[13px] font-semibold tracking-[.03em] [writing-mode:vertical-rl]">
                    {c.label}
                  </span>
                </button>
              );
            })}
            <span aria-hidden="true" className="m-auto" />
          </div>
          <div className="h-3 rounded-b-[5px] bg-black/30" />

          <div
            role="tabpanel"
            className={`mt-[22px] min-h-[150px] transition-opacity duration-[250ms] ${
              vis ? "opacity-100" : "opacity-0"
            }`}
          >
            {chapter && <Panel c={chapter} />}
          </div>
        </div>
      </div>

      <div
        ref={coverRef}
        aria-hidden="true"
        className={`pointer-events-none fixed z-20 overflow-hidden rounded-[10px] shadow-[0_30px_70px_rgba(0,0,0,.38)] ${
          box ? "" : "invisible"
        }`}
        style={{
          background: theme.book,
          color: theme.ink,
          left: box?.left,
          top: box?.top,
          width: box?.width,
          height: box?.height,
        }}
      >
        <div
          ref={frameRef}
          className="absolute inset-0 flex flex-col justify-between p-[8%_9%]"
        >
          <span className="text-[clamp(10px,1vw,12px)] font-semibold uppercase tracking-[.14em] opacity-80">
            {`Case ${pad(index + 1)}${type ? ` \u00b7 ${type}` : ""}`}
          </span>
          <p className="font-serif text-[clamp(26px,4vw,46px)] font-semibold leading-[1.05]">
            {title}
          </p>
          <span className="text-[clamp(10px,1vw,12px)] font-semibold uppercase tracking-[.14em] opacity-80">
            {subtitle}
          </span>
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,255,255,.2), transparent 6%, transparent 94%, rgba(0,0,0,.2))",
          }}
        />
      </div>
    </div>
  );
}

function Panel({ c }: { c: Chapter }) {
  const cover = c.imageKind === "cover" ? c.images?.[0] : undefined;
  return (
    <>
      <h2 className="mb-2 font-serif text-2xl font-semibold leading-[1.15]">
        {c.title}
      </h2>
      {c.text && <p className="mb-3.5 max-w-[560px] text-base">{c.text}</p>}

      {c.facts && (
        <dl className="mb-3.5 mt-2 grid max-w-[560px] grid-cols-2 gap-x-6 gap-y-3.5">
          {c.facts.map((f) => (
            <div key={f.label}>
              <dt className="mb-0.5 text-[11px] font-semibold uppercase tracking-[.12em] opacity-65">
                {f.label}
              </dt>
              <dd className="text-sm">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {c.cards && (
        <div className="mb-3.5 grid max-w-[640px] gap-3 sm:grid-cols-2">
          {c.cards.map((card, i) => (
            <div key={`${card.title}-${i}`} className="rounded-lg bg-black/10 p-4">
              {card.kicker && (
                <p className="text-[11px] font-semibold uppercase tracking-[.12em] opacity-70">
                  {card.kicker}
                </p>
              )}
              <h3 className="mt-1 font-serif text-lg font-semibold leading-[1.15]">
                {card.title}
              </h3>
              <p className="mt-1.5 text-sm">{card.text}</p>
            </div>
          ))}
        </div>
      )}

      {cover?.src && (
        <div className="relative mb-3.5 aspect-[16/9] w-full max-w-[640px] overflow-hidden rounded-lg bg-white/50">
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes="(min-width: 768px) 640px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      {c.images && c.imageKind !== "cover" && (
        <div className="mb-3.5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-0.5 pb-4 pt-1.5">
          {c.images.map((img, i) => (
            <figure key={`${img.src}-${i}`} className="flex-none snap-start">
              <div
                className={`relative overflow-hidden bg-white ${
                  c.imageKind === "phone"
                    ? "aspect-[9/16] w-[140px] rounded-3xl border-[6px] border-[#111]"
                    : "aspect-[4/3] w-[260px] rounded-lg"
                }`}
              >
                {img.src && (
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes={c.imageKind === "phone" ? "140px" : "260px"}
                    className="object-cover"
                  />
                )}
              </div>
              {img.caption && (
                <figcaption className="mt-1.5 max-w-[260px] text-xs opacity-80">
                  {img.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {c.status && (
        <span className="inline-block rounded-pill bg-black/15 px-3.5 py-2 text-[13px] font-semibold">
          {c.status}
        </span>
      )}

      {c.link && (
        <a
          href={c.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-2 inline-flex rounded-pill border-[1.5px] border-current px-4 py-2 text-[13px] font-semibold"
        >
          {c.link.label} &rarr;
        </a>
      )}
    </>
  );
}