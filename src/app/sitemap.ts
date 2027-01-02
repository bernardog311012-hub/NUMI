import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://numi-br.vercel.app/politica-de-reembolso",
      lastModified: new Date("2027-01-02"),
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];
}
