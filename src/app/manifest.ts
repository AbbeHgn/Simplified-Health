import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Simplified",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#faf6ef",
    theme_color: "#a2502f",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
