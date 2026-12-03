/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["@prisma/client"],
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  webpack: (config) => {
    // pdfjs-dist ships a worker that needs to be treated as an asset
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
