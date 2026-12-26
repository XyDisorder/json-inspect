import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JsonInspect - Inspect, diff, explore.",
    short_name: "JsonInspect",
    description: "Free online JSON inspector and validator. Explore JSON structures, generate TypeScript types, compare JSON files, and extract paths instantly.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#10b981",
    orientation: "any",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    categories: ["developer", "utilities", "productivity"],
    screenshots: [],
  };
}

