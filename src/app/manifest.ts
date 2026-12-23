import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NUMI — Aprenda. Organize. Evolua.",
    short_name: "NUMI",
    description:
      "Plataforma de evolução financeira pessoal para jovens de 12 a 21 anos. Organize seu dinheiro, crie metas e aprenda educação financeira.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F0",
    theme_color: "#FAF6F0",
    orientation: "portrait",
    lang: "pt-BR",
    categories: ["education", "finance", "lifestyle"],
    icons: [
      {
        src: "/icons/numi-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/numi-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
