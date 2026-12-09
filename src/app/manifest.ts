import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Simplified",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5ef",
    theme_color: "#112b24",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
