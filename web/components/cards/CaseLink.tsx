"use client";

import Link from "next/link";

export function CaseLink({
  href,
  slug,
  className,
  children,
}: {
  href: string;
  slug: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        const cover = e.currentTarget
          .closest("article")
          ?.querySelector("[data-cover]");
        if (!cover) return;
        const r = cover.getBoundingClientRect();
        try {
          window.sessionStorage.setItem(
            "caseFlight",
            JSON.stringify({
              type: "card",
              slug,
              t: Date.now(),
              rect: {
                left: r.left,
                top: r.top,
                width: r.width,
                height: r.height,
              },
            }),
          );
        } catch {
          // storage can be blocked, the animation is optional
        }
      }}
    >
      {children}
    </Link>
  );
}