import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CHOISISTABORNE",
    short_name: "choisistaborne",
    description: "Bornes de recharge pour voiture électrique.",
    start_url: "/",
    display: "browser",
    lang: "fr",
    background_color: "#FAF9F6",
    theme_color: "#2358E6",
    icons: [
      { src: "/images/misc/logo-192.png", sizes: "192x192", type: "image/png" },
      { src: "/images/misc/logo.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
