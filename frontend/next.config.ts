import type { NextConfig } from "next";

const basePath = (() => {
  const raw = process.env.BASE_PATH || "";
  if (!raw) return "";
  return raw.startsWith("/") ? raw : `/${raw}`;
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;


