import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getAllProjects } from "@/lib/content/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getAllProjects();
  return [
    { url: siteConfig.url },
    ...projects.map((p) => ({ url: `${siteConfig.url}/projects/${p.slug}` })),
  ];
}