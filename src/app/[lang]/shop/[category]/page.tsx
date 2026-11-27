import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { CategoryHero } from "@/components/category-hero";
import { CategoryTabs } from "@/components/category-tabs";
import { GridSkeleton, ShopListing } from "@/components/shop-listing";
import { getFacets, listPieces } from "@/lib/catalog";
import type { Category } from "@/lib/catalog/types";
import { localePath } from "@/lib/i18n";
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
  const { lang, t } = await getI18n();
  const { categories } = await getFacets();
  if (!isCategory(category) || !categories.includes(category)) notFound();
  const all = await listPieces({ category }, lang);

  return (
    <>
      <CategoryHero category={category} pieces={all} />
      <div className="container-site pt-8 pb-8 md:pt-12">
        <nav aria-label={t.piece.breadcrumb} className="label text-[10.5px] text-muted">
          <Link href={localePath(lang, "/shop")} className="hover:text-ink">
            {t.piece.shop}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{t.categories[category]}</span>
        </nav>
        <CategoryTabs categories={categories} current={category} />
        <Suspense fallback={<GridSkeleton />}>
          <ShopListing category={category} searchParams={props.searchParams} />
        </Suspense>
      </div>
    </>
  );
}

export default function CategoryPage(props: PageProps<"/[lang]/shop/[category]">) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}
