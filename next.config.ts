import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  outputFileTracingRoot: path.join(__dirname),
  // sanitize-html зависит от htmlparser2. Webpack не должен разбирать этот пакет:
  // сервер подключает его через require во время запроса.
  serverExternalPackages: ["sanitize-html", "mongodb", "mongodb-memory-server"],
  async rewrites() {
    const apiOrigin = process.env.API_ORIGIN || "http://127.0.0.1:5000";

    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
