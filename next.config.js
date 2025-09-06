/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  env: {
    NEXT_API_KEY: process.env.NEXT_API_KEY,
    DATABASE_URL: process.env.DATABASE_URL,
  },
};

module.exports = nextConfig;

