import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tool-registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://pdfforge.app";
  const staticRoutes = ["", "/tools", "/pricing", "/editor", "/ai", "/login", "/register"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));
  const toolRoutes = TOOLS.map((tool) => ({
    url: `${base}/${tool.slug}`,
    lastModified: new Date(),
  }));
  return [...staticRoutes, ...toolRoutes];
}
