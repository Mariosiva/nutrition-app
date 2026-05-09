import { defineConfig } from "vitest/config";

function resolveBase(): string {
  const explicitBase = process.env.VITE_BASE;

  if (explicitBase) return explicitBase;

  const repoFullName = process.env.GITHUB_REPOSITORY;
  const repoName = repoFullName?.split("/")[1];

  if (!repoName) return "./";

  if (repoName.endsWith(".github.io")) return "/";

  return `/${repoName}/`;
}

export default defineConfig({
  base: resolveBase(),
  server: {
    host: "0.0.0.0",
    port: 5173
  },
  preview: {
    host: "0.0.0.0",
    port: 4173
  },
  test: {
    environment: "jsdom",
    globals: true
  }
});
