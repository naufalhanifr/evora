import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Home-screen icons (Android). Browser tab and Apple icons come from app/favicon.ico, icon.svg and apple-icon.png.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Evora",
    start_url: "/",
    display: "browser",
    background_color: "#f7f7f3",
    theme_color: "#f7f7f3",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
