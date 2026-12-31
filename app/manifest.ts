import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "REDBOX LIVE ATTENDANCE",
    short_name: "REDBOX",
    description: "Aplikasi absensi host live REDBOX",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#252A31",
    theme_color: "#C62836",
    icons: [
      { src: "/redbox-app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}