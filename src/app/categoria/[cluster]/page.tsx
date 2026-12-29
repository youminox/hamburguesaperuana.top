import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
const PER_PAGE = 24;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return { title: "Categoría no encontrada" };

  return {
    title: `${cluster.name} — Guías y Comparativas`,
    description: cluster.description,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/` },
  };
}

export default async function ClusterPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const all = getPublishedArticlesByCluster(cluster.id);
  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const slice = all.slice(0, PER_PAGE);

  return (
    <ClusterHubView
      cluster={cluster}
      articles={slice}
      currentPage={1}
      totalPages={totalPages}
      totalCount={all.length}
    />
  );
}
