import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // CSS (petit) inliné dans <head> : supprime la feuille bloquante au premier affichage.
    inlineCss: true,
  },
  // Le site tient sur une page : les anciennes pages renvoient vers leur section.
  async redirects() {
    return [
      { source: "/a-propos", destination: "/#a-propos", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/projets", destination: "/#projets", permanent: true },
    ];
  },
  images: {
    // Captures et portrait sont hébergés sur Cloudinary (dossier portfolio/),
    // redimensionnés par Cloudinary lui-même (f_auto,q_auto).
    loader: "custom",
    loaderFile: "./src/lib/cloudinary-loader.ts",
  },
};

export default nextConfig;
