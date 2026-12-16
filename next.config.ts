import type { NextConfig } from "next";

function getAssetPrefix() {
  const proxyUri = process.env.VSCODE_PROXY_URI;
  if (!proxyUri) return undefined;

  try {
    return decodeURIComponent(new URL(proxyUri).pathname)
      .replace(/\{\{port\}\}/g, process.env.PORT ?? "3000")
      .replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

const nextConfig: NextConfig = {
  assetPrefix: getAssetPrefix(),
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;