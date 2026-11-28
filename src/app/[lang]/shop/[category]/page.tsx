import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GridSkeleton, ShopListing } from "@/components/shop-listing";
import { getFacets } from "@/lib/catalog";
import type { Category } from "@/lib/catalog/types";
import { alternatesFor, getI18n } from "@/lib/locale-server";
import { CATEGORY_ORDER } from "@/lib/site";

function isCategory(value: string): value is Category {
  return (CATEGORY_ORDER as string[]).includes(value);
}

export async function generateStaticParams() {
  const { categories } = await getFacets();
  return categories.map((category) => ({ category }));
}

export async function generateMetadata(props: PageProps<"/[lang]/shop/[category]">): Promise<Metadata> {
  const { category } = await props.params;
  if (!isCategory(category)) return {};
  const { lang, t } = await getI18n();
  const label = t.categories[category];
  return {
    title: t.meta.category.title(label),
    description: t.meta.category.description(label),
    alternates: alternatesFor(lang, `/shop/${category}`),
  };
}

async function CategoryContent(props: PageProps<"/[lang]/shop/[category]">) {
  const { category } = await props.params;
  const { categories } = await getFacets();
  if (!isCategory(category) || !categories.includes(category)) notFound();
  return <ShopListing category={category} searchParams={props.searchParams} />;
}

export default function CategoryPage(props: PageProps<"/[lang]/shop/[category]">) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}
