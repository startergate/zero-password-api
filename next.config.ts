import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // app/global-not-found.tsx: the root layout sits under [lang], so unmatched pages need their
    // own document to get a server-rendered 404 with <html lang> (spec §3.3).
    globalNotFound: true,
  },
  // zero-password reads databases/<domain>/rule.json with a path built at request time,
  // so file tracing cannot see it. Include the whole directory in the API bundle.
  // Keys are picomatch globs on the route path, so the brackets are escaped.
  outputFileTracingIncludes: {
    "/api/\\[domain\\]": ["./node_modules/zero-password/databases/**/*"],
  },
};

export default nextConfig;
