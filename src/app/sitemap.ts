import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: "https://iswhatis.org", lastModified, changeFrequency: "daily", priority: 1 },
    { url: "https://iswhatis.org/matchups", lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: "https://iswhatis.org/submit", lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: "https://iswhatis.org/sponsor", lastModified, changeFrequency: "weekly", priority: 0.5 },
  ];
}
