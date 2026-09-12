/** @type {import('next').NextConfig} */
const nextConfig = {
  // ...existing config...
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
    };
    return config;
  },
}

module.exports = nextConfig
