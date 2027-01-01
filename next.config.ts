import type { NextConfig } from "next";
import { LAW_ROOT_INDEX } from "./src/lib/ad-landing-lead";

const homepage = "https://www.storentechai.com/";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // So /ai-opportunity-map/, /map/, /roia/, and /free-ai-map/ can 301
  // in one hop instead of Next.js 308ing away the slash first.
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        source: "/for",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/for/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      ...(LAW_ROOT_INDEX.sendNoindexHeader
        ? [
            {
              source: "/law",
              headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
            },
          ]
        : []),
      // Nested specialty ad landings only. `:path*` also matches the
      // vertical roots; keep /law/:path+ noindex even after /law is indexed.
      {
        source: "/law/:path+",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/contractors/:path+",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/llms-full.txt",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/opportunity/",
        destination: "/opportunity",
        statusCode: 301,
      },
      {
        source: "/ai-opportunity-map",
        destination: "/opportunity",
        statusCode: 301,
      },
      {
        source: "/ai-opportunity-map/",
        destination: "/opportunity",
        statusCode: 301,
      },
      {
        source: "/map",
        destination: "/opportunity",
        statusCode: 301,
      },
      {
        source: "/map/",
        destination: "/opportunity",
        statusCode: 301,
      },
      {
        source: "/roia",
        destination: "/opportunity",
        statusCode: 301,
      },
      {
        source: "/roia/",
        destination: "/opportunity",
        statusCode: 301,
      },
      {
        source: "/free-ai-map",
        destination: "/ai-map-prompt",
        statusCode: 301,
      },
      {
        source: "/free-ai-map/",
        destination: "/ai-map-prompt",
        statusCode: 301,
      },
      {
        source: "/free-ai-map/:path*",
        destination: "/ai-map-prompt",
        statusCode: 301,
      },
      // GSC 404s and retired WordPress paths. skipTrailingSlashRedirect
      // is on, so slash and no-slash sources are listed separately.
      {
        source: "/start-here",
        destination: "/contact",
        statusCode: 301,
      },
      {
        source: "/start-here/",
        destination: "/contact",
        statusCode: 301,
      },
      {
        source: "/pages",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/pages/",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/consulting",
        destination: "/services",
        statusCode: 301,
      },
      {
        source: "/consulting/",
        destination: "/services",
        statusCode: 301,
      },
      {
        source: "/contact-us",
        destination: "/contact",
        statusCode: 301,
      },
      {
        source: "/contact-us/",
        destination: "/contact",
        statusCode: 301,
      },
      {
        source: "/about-us",
        destination: "/about",
        statusCode: 301,
      },
      {
        source: "/about-us/",
        destination: "/about",
        statusCode: 301,
      },
      {
        source: "/feed",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/feed/",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/rss.xml",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/comments/feed",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/comments/feed/",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/what-we-do",
        destination: "/services",
        statusCode: 301,
      },
      {
        source: "/what-we-do/",
        destination: "/services",
        statusCode: 301,
      },
      {
        source: "/what-we-do/:path*",
        destination: "/services",
        statusCode: 301,
      },
      {
        source: "/disruptive-technology",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/disruptive-technology/",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/disruptive-technology/:path*",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/category",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/category/",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/category/:path*",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/author",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/author/",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/author/:path*",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/page",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/page/",
        destination: "/blog",
        statusCode: 301,
      },
      {
        source: "/page/:path*",
        destination: "/blog",
        statusCode: 301,
      },
      // Retired interview and /redo routes first so they beat pay-host catch-alls.
      {
        source: "/ceo",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/ceo/:path*",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/cfo",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/cfo/:path*",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/ops",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/ops/:path*",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/redo",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/redo/:path*",
        destination: homepage,
        permanent: true,
      },
      {
        source: "/pay",
        destination: homepage,
        permanent: false,
      },
      {
        source: "/pay/:path*",
        destination: homepage,
        permanent: false,
      },
      {
        source: "/",
        has: [{ type: "host", value: "pay.storentechai.com" }],
        destination: homepage,
        permanent: false,
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.pay.storentechai.com" }],
        destination: homepage,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
