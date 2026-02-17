import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Keep pdf-parse (and the pdfjs-dist it wraps) out of the Turbopack/webpack
     bundle so Node can resolve the worker file from disk at runtime. */
  serverExternalPackages: ["pdf-parse", "pdfjs-dist"],
};

export default nextConfig;
