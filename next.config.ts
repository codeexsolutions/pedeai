import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Painel é autenticado e dinâmico por natureza (dados por pizzaria),
  // não se beneficia de cache/prerender estático.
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
