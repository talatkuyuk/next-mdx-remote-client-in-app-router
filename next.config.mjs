/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Next.js 14 can't run ESLint 10 during the build, use "npm run lint" instead
  eslint: { ignoreDuringBuilds: true },

  /* uncomment below if need static export */
  // output: "export",
};

export default nextConfig;
