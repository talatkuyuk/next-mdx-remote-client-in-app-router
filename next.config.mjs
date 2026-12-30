/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // prevent "next dev" from creating the file AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },

  /* uncomment below if need static export */
  // output: "export",
};

export default nextConfig;
