import type { MetadataRoute } from "next";
import { BUSINESS } from "@/data/business";

export default function robots(): MetadataRoute.Robots {
  const base = BUSINESS.siteUrl.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/order/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
