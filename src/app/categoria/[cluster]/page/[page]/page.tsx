import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
const PER_PAGE = 24;

export async function generateStaticParams() {
  const params: { cluster: string; page: string }[] = [];
  for (const c of CLUSTERS) {
    const count = getPublishedArticlesByCluster(c.id).length;
    const totalPages = Math.max(1, Math.ceil(count / PER_PAGE));
    for (let p = 2; p <= totalPages; p++) {
      params.push({ cluster: c.id, page: String(p) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return { title: "Categoría no encontrada" };

  return {
    title: `${cluster.name} — Página ${page}`,
    description: cluster.description,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/page/${page}/` },
    robots: { index: true, follow: true },
  };
}

export default async function ClusterPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}) {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  const pageNum = Number(page);
  if (!cluster || !Number.isInteger(pageNum) || pageNum < 2) notFound();

  const all = getPublishedArticlesByCluster(cluster.id);
  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  if (pageNum > totalPages) notFound();

  const slice = all.slice((pageNum - 1) * PER_PAGE, pageNum * PER_PAGE);

  return (
    <ClusterHubView
      cluster={cluster}
      articles={slice}
      currentPage={pageNum}
      totalPages={totalPages}
      totalCount={all.length}
    />
  );
}
