import type { MetadataRoute } from "next";
import { loadOwnerTests } from "@/lib/owner-tests";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: "https://iswhatis.org", lastModified, changeFrequency: "daily", priority: 1 },
    { url: "https://iswhatis.org/andrews-tests", lastModified, changeFrequency: "weekly", priority: 0.8 },
    {
      url: "https://iswhatis.org/andrews-tests/smart-enough-calculator",
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    ...loadOwnerTests().map((test) => ({
      url: `https://iswhatis.org/andrews-tests/${test.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: "https://iswhatis.org/matchups", lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: "https://iswhatis.org/submit", lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: "https://iswhatis.org/sponsor", lastModified, changeFrequency: "weekly", priority: 0.5 },
    { url: "https://iswhatis.org/credits", lastModified, changeFrequency: "monthly", priority: 0.3 },
  ];
}
