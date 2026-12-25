import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { getCurrentUserSession } from "@/lib/permissions/rbac";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { buildSeoMetadata } from "@/modules/seo/metadata-builder";

export const metadata: Metadata = buildSeoMetadata({
  pathname: "/checkout",
  locale: "pt-BR",
  title: "Checkout Individual",
  description: "Finalização segura de assinatura individual no LivesFans.",
  robotsIndex: false,
  robotsFollow: false,
});

interface CheckoutPageProps {
  searchParams: Promise<{ live?: string }>;
}

export default async function CheckoutPage({
  searchParams,
}: CheckoutPageProps) {
  const { live: slug } = await searchParams;
  if (!slug) notFound();

  const user = await getCurrentUserSession().catch(() => null);
  if (!user) {
    redirect(`/login`);
  }

  const live = await prisma.live
    .findUnique({
      where: { slug, status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        priceCents: true,
        currency: true,
        internationalPriceCents: true,
        internationalCurrency: true,
        accessDurationHours: true,
      },
    })
    .catch(() => null);

  if (!live) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <CheckoutClient
        liveId={live.id}
        liveSlug={live.slug}
        liveTitle={live.title}
        priceCents={live.priceCents}
        currency={live.currency}
        internationalPriceCents={live.internationalPriceCents}
        internationalCurrency={live.internationalCurrency}
        accessDurationHours={live.accessDurationHours}
      />
    </div>
  );
}
