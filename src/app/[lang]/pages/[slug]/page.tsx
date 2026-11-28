import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { localePath } from "@/lib/i18n";
import { alternatesFor, getI18n } from "@/lib/locale-server";
import { isPolicySlug, POLICIES, POLICY_ORDER } from "@/lib/policies";

/*
 * Policy pages at the addresses Aram asked for (/pages/<slug>), with her text
 * word for word (src/lib/policies.ts). English in both languages.
 */

export function generateStaticParams() {
  return POLICY_ORDER.map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/[lang]/pages/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  if (!isPolicySlug(slug)) return {};
  const { lang } = await getI18n();
  const p = POLICIES[slug];
  return { title: p.title, description: (p.intro[p.intro.length - 1] ?? p.sections[0].body[0]).slice(0, 155), alternates: alternatesFor(lang, `/pages/${slug}`) };
}

/** Emails and the site address in her text become links; the words stay exactly hers. */
function Linked({ text }: { text: string }) {
  const parts = text.split(/(vintagebijouxbyaramtaj@gmail\.com|https:\/\/aramtajvintage\.com\/)/g);
  return (
    <>
      {parts.map((part, i) =>
        part === "vintagebijouxbyaramtaj@gmail.com" ? (
          <a key={i} href={`mailto:${part}`} className="link-underline">
            {part}
          </a>
        ) : part === "https://aramtajvintage.com/" ? (
          <a key={i} href={part} className="link-underline">
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export default async function PolicyPage(props: PageProps<"/[lang]/pages/[slug]">) {
  const { slug } = await props.params;
  if (!isPolicySlug(slug)) notFound();
  const { lang } = await getI18n();
  const p = POLICIES[slug];
  const href = (s: keyof typeof POLICIES) => localePath(lang, `/pages/${s}`);

  return (
    <article lang="en" className="container-site pt-14 pb-10 md:pt-24">
      <header className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Vintage Bijoux</p>
        <h1 className="display-lg mt-5">{p.title}</h1>
        <p className="mt-5 text-[0.75rem] tracking-[0.14em] text-muted uppercase">Last updated: {p.updated}</p>
      </header>

      <div className="policy-body mx-auto mt-14 max-w-2xl md:mt-20">
        {p.intro.map((para, i) => (
          <p key={i} className={i === 0 && slug === "privacy-policy" ? "eyebrow !text-ink" : "lede text-ink/85"}>
            <Linked text={para} />
          </p>
        ))}
        {p.sections.map((s) => (
          <section key={s.heading} className="border-t border-line pt-8">
            <h2 className="display-sm">{s.heading}</h2>
            {s.body.map((para, i) => (
              <p key={i}>
                <Linked text={para} />
              </p>
            ))}
            {s.link && (
              <Link href={href(s.link)} className="link-line mt-2">
                Read {POLICIES[s.link].title}
              </Link>
            )}
          </section>
        ))}
        {p.closing?.map((para, i) => (
          <p key={i} className="border-t border-line pt-8 font-serif text-[1.25rem] leading-snug">
            {para}
          </p>
        ))}
      </div>

      <nav aria-label="Related Policies" className="mx-auto mt-20 max-w-2xl border-t border-ink pt-8">
        <p className="eyebrow">Related Policies</p>
        <ul className="mt-5 grid gap-1 sm:grid-cols-3 sm:gap-6">
          {p.related.map((r) => (
            <li key={r}>
              <Link href={href(r)} className="row-fx block py-2 text-[0.9375rem]">
                <span className="fx-shift">{POLICIES[r].title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
