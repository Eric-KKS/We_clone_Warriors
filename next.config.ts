import type { NextConfig } from "next";

function getDevelopmentAssetPrefix() {
  if (process.env.NODE_ENV !== "development") return undefined;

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
  output: "export",
  trailingSlash: true,
  assetPrefix: getDevelopmentAssetPrefix(),
};

export default nextConfig;