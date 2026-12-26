import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = SITE_URL;

  const routes = [
    "",
    "/fieldlens",
    "/contact",
    "/privacy-policy",
    "/terms-of-service",
    "/cookie-policy",
    "/legal-notice",
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/fieldlens" ? "daily" : "monthly",
    priority: route === "" || route === "/fieldlens" ? 1.0 : 0.7,
  }));
}

