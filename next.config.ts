import type { NextConfig } from "next";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync("./package.json", "utf8")) as {
  version?: string;
};
const commitSha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "local";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_APP_VERSION: version || "1.0.0",
    NEXT_PUBLIC_BUILD_SHA: commitSha,
  },
};

export default nextConfig;
