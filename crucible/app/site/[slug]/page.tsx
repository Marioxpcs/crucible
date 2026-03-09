import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const business = await db.business.findUnique({ where: { slug } });
  if (!business) return { title: "Not Found" };
  return {
    title: business.name,
    description: business.description ?? undefined,
  };
}

export default async function SitePage({ params }: Props) {
  const { slug } = await params;

  const business = await db.business.findUnique({
    where: { slug, published: true },
    include: {
      services: true,
      hours: { orderBy: { dayOfWeek: "asc" } },
      socialLinks: true,
    },
  });

  if (!business) notFound();

  // Track page view (fire-and-forget)
  db.pageView
    .create({ data: { businessId: business.id, path: `/site/${slug}` } })
    .catch(() => {});

  return (
    <main className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold">{business.name}</h1>
        {business.description && (
          <p className="mt-4 text-lg text-gray-600">{business.description}</p>
        )}
        {business.phone && (
          <p className="mt-2 text-gray-700">
            <a href={`tel:${business.phone}`}>{business.phone}</a>
          </p>
        )}
        <p className="mt-8 text-sm text-gray-400">
          Site template — coming soon
        </p>
      </div>
    </main>
  );
}
