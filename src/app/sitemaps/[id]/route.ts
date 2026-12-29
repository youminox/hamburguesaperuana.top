import { NextResponse } from "next/server";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cleanId = id.replace(/\.xml$/i, "");
  const published = getPublishedArticleIndex();

  let urls: { loc: string; lastmod: string; priority: string; changefreq: string }[] = [];

  if (cleanId === "pages") {
    const corePages = [
      { path: "/", priority: "1.0", changefreq: "daily" },
      { path: "/calculadora-hamburguesas/", priority: "0.95", changefreq: "weekly" },
      { path: "/guias/", priority: "0.85", changefreq: "daily" },
      { path: "/carlos-eden-lingan-borja/", priority: "0.85", changefreq: "monthly" },
      { path: "/mapa-del-sitio/", priority: "0.8", changefreq: "daily" },
      { path: "/sobre-nosotros/", priority: "0.7", changefreq: "monthly" },
      { path: "/aviso-afiliados-amazon/", priority: "0.5", changefreq: "yearly" },
      { path: "/politica-de-privacidad/", priority: "0.5", changefreq: "yearly" },
      { path: "/terminos-y-condiciones/", priority: "0.5", changefreq: "yearly" },
      { path: "/aviso-legal/", priority: "0.5", changefreq: "yearly" },
    ];
    urls = [
      ...corePages.map((p) => ({
        loc: `${SITE_URL}${p.path}`,
        lastmod: LAUNCH_DATE_ISO,
        priority: p.priority,
        changefreq: p.changefreq,
      })),
      ...CLUSTERS.map((c) => {
        const clusterLatest = published
          .filter((a) => a.cluster === c.id)
          .reduce((acc, a) => (a.updatedAt > acc ? a.updatedAt : acc), LAUNCH_DATE_ISO);
        return {
          loc: `${SITE_URL}/categoria/${c.id}/`,
          lastmod: clusterLatest,
          priority: "0.9",
          changefreq: "daily",
        };
      }),
    ];
  } else if (cleanId === "transactional") {
    urls = published
      .filter((a) => a.type === "transactional")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt,
        priority: a.requiresImage ? "0.9" : "0.8",
        changefreq: "weekly",
      }));
  } else if (cleanId === "informational") {
    urls = published
      .filter((a) => a.type === "informational")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt,
        priority: "0.75",
        changefreq: "monthly",
      }));
  } else {
    return new NextResponse("Not Found", { status: 404 });
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
      )
      .join("\n") +
    `\n</urlset>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
