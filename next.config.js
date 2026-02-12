const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin();

const nextConfig = {
  reactStrictMode: false,
  devIndicators: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "groundz.net", pathname: "/**" },
    ],
  },
};

module.exports = withNextIntl(nextConfig);
