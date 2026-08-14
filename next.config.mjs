/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the workspace root — a stray lockfile in the home directory confuses inference.
  turbopack: { root: import.meta.dirname },
  images: {
    // Serve images as-is — no Vercel Image Optimization transformations.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
};

export default nextConfig;
