import { NextResponse } from "next/server";
import { getPublishedArticleIndex } from "@/lib/articles";
import { LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET() {
  const published = getPublishedArticleIndex();
  const tx = published.filter((a) => a.type === "transactional");
  const info = published.filter((a) => a.type === "informational");

  const latestDate = (list: typeof published) =>
    list.reduce((acc, a) => (a.updatedAt > acc ? a.updatedAt : acc), LAUNCH_DATE_ISO);

  const subSitemaps = [
    { loc: `${SITE_URL}/sitemaps/pages.xml`, lastmod: LAUNCH_DATE_ISO },
    ...(tx.length > 0
      ? [{ loc: `${SITE_URL}/sitemaps/transactional.xml`, lastmod: latestDate(tx) }]
      : []),
    ...(info.length > 0
      ? [{ loc: `${SITE_URL}/sitemaps/informational.xml`, lastmod: latestDate(info) }]
      : []),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    subSitemaps
      .map((s) => `  <sitemap><loc>${s.loc}</loc><lastmod>${s.lastmod}</lastmod></sitemap>`)
      .join("\n") +
    `\n</sitemapindex>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
