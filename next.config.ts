import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/charts/**", search: "?v=20261230a" },
      { pathname: "/charts/**", search: "?v=20261230b" },
      { pathname: "/hero/**", search: "?v=20261230a" },
      { pathname: "/hero/**", search: "?v=20261230b" },
      { pathname: "/photos/**", search: "" },
    ],
  },
  partialPrefetching: true,
  serverExternalPackages: ["pg"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
