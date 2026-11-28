import type { SiteSettings } from "@/lib/content/settings";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="border-t border-line px-5 pb-[30px] pt-[26px] text-xs text-muted md:px-10">
      {settings.name} &middot; {settings.tagline} &middot; &copy;{" "}
      {new Date().getFullYear()}
    </footer>
  );
}