import path from "node:path";
import { fileURLToPath } from "node:url";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

if (process.env.NODE_ENV === "development") {
	initOpenNextCloudflareForDev();
}

// Pin the workspace root to the monorepo root so Turbopack doesn't mis-infer
// it (breaks in Docker, where cwd may differ from the package dir).
const here = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.resolve(here, "../..");

const nextConfig: NextConfig = {
	turbopack: {
		root: monorepoRoot,
	},
};

export default nextConfig;
