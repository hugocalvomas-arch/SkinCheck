import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // fuentes del informe PDF, que se leen del disco en el servidor
  outputFileTracingIncludes: { '/kiosko/[id]': ['./src/server/datos/fuentes/**'], '/piel/analisis': ['./src/server/datos/fuentes/**'], '/app/admin/apis': ['./public/ejemplos/antes.jpg', './public/ejemplos/cara-55.jpg', './public/ejemplos/hombre-25.jpg', './public/ejemplos/hombre-60.jpg'] },
  serverExternalPackages: ['@react-pdf/renderer'],
  partialPrefetching: true,
  // la foto del análisis de piel viaja en una server action
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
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
