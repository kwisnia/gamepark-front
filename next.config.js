const remotePatterns = [
  { protocol: "https", hostname: "images.igdb.com" },
  { protocol: "https", hostname: "media.istockphoto.com" },
  { protocol: "https", hostname: "gamepark-api.duckdns.org" },
  { protocol: "http", hostname: "localhost" },
];

const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();
if (configuredApiUrl) {
  try {
    const normalized = /^https?:\/\//i.test(configuredApiUrl)
      ? configuredApiUrl
      : `https://${configuredApiUrl}`;
    const apiHost = new URL(normalized).hostname;
    if (
      apiHost &&
      !remotePatterns.some((pattern) => pattern.hostname === apiHost)
    ) {
      remotePatterns.push({ protocol: "https", hostname: apiHost });
    }
  } catch {
    // Ignore malformed NEXT_PUBLIC_API_URL during build config evaluation
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns,
    unoptimized: true,
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    });

    return config;
  },
};

module.exports = nextConfig;
