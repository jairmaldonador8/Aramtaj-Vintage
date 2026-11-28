import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton, ShopListing } from "@/components/shop-listing";
import { alternatesFor, getI18n } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return { title: t.meta.shop.title, description: t.meta.shop.description, alternates: alternatesFor(lang, "/shop") };
}

export default function ShopPage(props: PageProps<"/[lang]/shop">) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <ShopListing searchParams={props.searchParams} />
    </Suspense>
  );
}
