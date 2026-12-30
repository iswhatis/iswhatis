import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/charts/**", search: "?v=20261230a" },
      { pathname: "/hero/**", search: "?v=20261230a" },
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
