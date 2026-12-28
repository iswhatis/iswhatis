import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/go/"],
    },
    sitemap: "https://iswhatis.org/sitemap.xml",
    host: "https://iswhatis.org",
  };
}
