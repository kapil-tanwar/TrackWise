// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable ESLint during production builds to avoid CLI option errors
  eslint: {
    ignoreDuringBuilds: true,
  },
  // You can add other custom config here if needed
};

module.exports = nextConfig;
