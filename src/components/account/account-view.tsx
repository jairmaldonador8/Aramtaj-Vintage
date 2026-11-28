"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { HeartToggle, useWishlist } from "@/components/bag";
import { Price } from "@/components/price";
import { useI18n } from "@/components/providers";
import { type GiftCard, type Profile, type Reservation, useSession } from "@/lib/account";
import { INTL_LOCALE, localePath } from "@/lib/i18n";
import { whatsappLink } from "@/lib/site";
import { supabase } from "@/lib/supabase/client";

/*
 * My account, fashion-house edition (28 nov 2026, Jair: "que se sienta de ultralujo").
 * Signed out: SIGN IN (email → 6-digit code) beside CREATE AN ACCOUNT (name, email,
 * privacy consent → same code). Signed in: a quiet profile with six sections.
 * Phase 1 has no checkout: reservations are the "Reserve this piece" requests made
 * while signed in, and Aram moves their status (and issues gift cards) by hand in
 * Supabase. In phase 2 they come from Shopify orders and Shopify gift cards.
 */

export function AccountView() {
  const session = useSession();
  return (
    <div className="acc container-site pt-10 pb-24 md:pt-16">
      {session === undefined ? <div className="min-h-[60svh]" aria-busy="true" /> : session ? <Dashboard session={session} /> : <Auth />}
    </div>
  );
}

/* ─────────────────────────── Sign in / register ─────────────────────────── */

type Step = { kind: "form" } | { kind: "code"; email: string; register: boolean };

function Auth() {
  const { lang, t } = useI18n();
  const a = t.account;
  const uid = useId();
  const [step, setStep] = useState<Step>({ kind: "form" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (email: string, register: boolean, meta?: Record<string, string>) => {
    const sb = supabase();
    if (!sb) return setError(a.errors.unavailable);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(a.errors.email);
    setBusy(true);
    setError("");
    const { error: err } = await sb.auth.signInWithOtp({
      email,
      options: {
        // Signing in with an unknown email simply creates the account (no dead end).
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}${localePath(lang, "/account")}`,
        data: register ? meta : { lang },
      },
    });
    setBusy(false);
    if (err) return setError(err.status === 429 ? a.errors.rate : a.errors.generic);
    setStep({ kind: "code", email, register });
  };

  if (step.kind === "code") return <CodeStep email={step.email} onBack={() => setStep({ kind: "form" })} onResend={() => send(step.email, false)} />;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="acc-h1 text-center">{a.title}</h1>
      <div className="mt-12 grid gap-16 md:mt-16 md:grid-cols-2 md:gap-0">
        {/* SIGN IN */}
        <form
          className="md:border-r md:border-line md:pr-16"
          onSubmit={(e) => {
            e.preventDefault();
            const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
            send(email, false);
          }}
        >
          <h2 className="acc-label font-semibold">{a.signIn}</h2>
          <p className="acc-text mt-3">{a.signInLede}</p>
          <label htmlFor={`${uid}-in`} className="acc-label mt-8 block text-muted">
            {a.email}
          </label>
          <input id={`${uid}-in`} name="email" type="email" required autoComplete="email" inputMode="email" className="acc-field" />
          <button type="submit" disabled={busy} className="acc-btn mt-8 w-full">
            {busy ? a.sending : a.sendCode}
          </button>
        </form>

        {/* CREATE AN ACCOUNT */}
        <form
          className="md:pl-16"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (f.get("privacy") !== "on") return setError(a.errors.privacy);
            send(String(f.get("email") ?? "").trim(), true, {
              first_name: String(f.get("first_name") ?? "").trim(),
              last_name: String(f.get("last_name") ?? "").trim(),
              lang,
              privacy_accepted: "true",
            });
          }}
        >
          <h2 className="acc-label font-semibold">{a.register}</h2>
          <p className="acc-text mt-3">{a.registerLede}</p>
          <ul className="acc-text mt-5 space-y-1.5">
            {a.perks.map((p) => (
              <li key={p} className="flex gap-3">
                <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-ink/40" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid grid-cols-2 gap-x-6">
            <div>
              <label htmlFor={`${uid}-fn`} className="acc-label block text-muted">
                {a.firstName}
              </label>
              <input id={`${uid}-fn`} name="first_name" required autoComplete="given-name" maxLength={80} className="acc-field" />
            </div>
            <div>
              <label htmlFor={`${uid}-ln`} className="acc-label block text-muted">
                {a.lastName}
              </label>
              <input id={`${uid}-ln`} name="last_name" autoComplete="family-name" maxLength={80} className="acc-field" />
            </div>
          </div>
          <label htmlFor={`${uid}-up`} className="acc-label mt-6 block text-muted">
            {a.email}
          </label>
          <input id={`${uid}-up`} name="email" type="email" required autoComplete="email" inputMode="email" className="acc-field" />
          <label className="acc-text mt-6 flex items-start gap-3">
            <input type="checkbox" name="privacy" required className="acc-check mt-[0.2em]" />
            <span>
              {a.privacy}{" "}
              <Link href={localePath(lang, "/pages/privacy-policy")} className="underline underline-offset-4">
                {a.privacyLink}
              </Link>
              .
            </span>
          </label>
          <button type="submit" disabled={busy} className="acc-btn mt-8 w-full">
            {busy ? a.sending : a.register}
          </button>
        </form>
      </div>
      <p role="alert" aria-live="polite" className="acc-text mt-8 min-h-5 text-center text-velvet">
        {error}
      </p>
    </div>
  );
}

function CodeStep({ email, onBack, onResend }: { email: string; onBack: () => void; onResend: () => void }) {
  const { t } = useI18n();
  const a = t.account;
  const uid = useId();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mx-auto max-w-sm text-center"
      onSubmit={async (e) => {
        e.preventDefault();
        const token = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\D/g, "");
        const sb = supabase();
        if (!sb || token.length < 6) return setError(a.errors.code);
        setBusy(true);
        const { error: err } = await sb.auth.verifyOtp({ email, token, type: "email" });
        setBusy(false);
        if (err) setError(err.status === 429 ? a.errors.rate : a.errors.code);
        // On success the session listener swaps this view for the profile.
      }}
    >
      <h1 className="acc-h1">{a.codeTitle}</h1>
      <p className="acc-text mt-4">{a.codeLede(email)}</p>
      <label htmlFor={`${uid}-code`} className="acc-label mt-10 block text-muted">
        {a.code}
      </label>
      <input
        id={`${uid}-code`}
        name="code"
        required
        autoFocus
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9 ]{6,8}"
        maxLength={8}
        className="acc-field acc-field--code"
      />
      <button type="submit" disabled={busy} className="acc-btn mt-8 w-full">
        {busy ? a.verifying : a.verify}
      </button>
      <p role="alert" aria-live="polite" className="acc-text mt-4 min-h-5 text-velvet">
        {error}
      </p>
      <div className="mt-4 flex justify-center gap-6">
        <button type="button" onClick={onResend} className="acc-link">
          {a.resend}
        </button>
        <button type="button" onClick={onBack} className="acc-link">
          {a.otherEmail}
        </button>
      </div>
    </form>
  );
}

/* ─────────────────────────────── Profile ─────────────────────────────── */

const TABS = ["overview", "reservations", "wishlist", "gifts", "notifications", "details"] as const;
type Tab = (typeof TABS)[number];

function Dashboard({ session }: { session: Session }) {
  const { lang, t } = useI18n();
  const a = t.account;
  const [tab, setTab] = useState<Tab>("overview");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [gifts, setGifts] = useState<GiftCard[]>([]);

  const load = useCallback(async () => {
    const sb = supabase();
    if (!sb) return;
    const [p, r, g] = await Promise.all([
      sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle(),
      sb.from("reservations").select("*").order("created_at", { ascending: false }),
      sb.from("gift_cards").select("*").order("created_at", { ascending: false }),
    ]);
    if (p.data) setProfile(p.data as Profile);
    if (r.data) setReservations(r.data as Reservation[]);
    if (g.data) setGifts(g.data as GiftCard[]);
  }, [session.user.id]);

  useEffect(() => {
    // Open the section named in the URL (#reservations…) and load the account.
    const h = window.location.hash.slice(1) as Tab;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the hash once, after hydration
    if (TABS.includes(h)) setTab(h);
    load();
  }, [load]);

  const go = (next: Tab) => {
    setTab(next);
    try {
      window.history.replaceState(window.history.state, "", `#${next}`);
    } catch {}
  };

  const since = new Intl.DateTimeFormat(INTL_LOCALE[lang], { month: "long", year: "numeric" }).format(new Date(session.user.created_at));
  const name = profile?.first_name ?? "";

  return (
    <div className="mx-auto max-w-5xl">
      <header className="text-center">
        <p className="acc-label text-muted">{a.title}</p>
        <h1 className="acc-hello mt-4">{a.hello(name)}</h1>
        <p className="acc-label mt-3 text-muted">
          {a.memberSince(since)} · {session.user.email}
        </p>
      </header>

      <nav aria-label={a.title} className="acc-tabs mt-12">
        <ul className="flex gap-x-7 overflow-x-auto md:justify-center">
          {TABS.map((k) => (
            <li key={k} className="shrink-0">
              <button type="button" onClick={() => go(k)} aria-current={tab === k ? "page" : undefined} className="acc-tab">
                {a.tabs[k]}
              </button>
            </li>
          ))}
          <li className="shrink-0">
            <button type="button" onClick={() => supabase()?.auth.signOut()} className="acc-tab text-muted">
              {a.signOut}
            </button>
          </li>
        </ul>
      </nav>

      <section className="mt-12 md:mt-16">
        {tab === "overview" && <Overview profile={profile} reservations={reservations} onGo={go} />}
        {tab === "reservations" && <Reservations list={reservations} />}
        {tab === "wishlist" && <Wishlist />}
        {tab === "gifts" && <Gifts list={gifts} userId={session.user.id} onSent={load} />}
        {tab === "notifications" && profile && <Notifications profile={profile} onSaved={setProfile} />}
        {tab === "details" && profile && <Details profile={profile} onSaved={setProfile} />}
      </section>
    </div>
  );
}

function Overview({ profile, reservations, onGo }: { profile: Profile | null; reservations: Reservation[]; onGo: (t: Tab) => void }) {
  const { t } = useI18n();
  const a = t.account;
  const [copied, setCopied] = useState(false);
  const code = profile?.circle_code ?? "CIRCLE10";
  const last = reservations[0];
  return (
    <div className="grid gap-12 md:grid-cols-2 md:gap-16">
      <div className="acc-card text-center">
        <p className="acc-label text-muted">{a.circleTitle}</p>
        <p className="acc-code mt-5">{code}</p>
        <p className="acc-text mx-auto mt-5 max-w-[34ch]">{a.circleBody}</p>
        <button
          type="button"
          className="acc-link mt-6"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            } catch {}
          }}
        >
          <span aria-live="polite">{copied ? a.copied : a.copy}</span>
        </button>
      </div>
      <div>
        <p className="acc-label font-semibold">{a.tabs.reservations}</p>
        {last ? (
          <div className="mt-5">
            <ReservationRow r={last} />
            <button type="button" onClick={() => onGo("reservations")} className="acc-link mt-6">
              {t.nav.viewAll}
            </button>
          </div>
        ) : (
          <Empty text={a.emptyReservations} />
        )}
      </div>
    </div>
  );
}

function ReservationRow({ r }: { r: Reservation }) {
  const { lang, t } = useI18n();
  const a = t.account;
  const date = new Intl.DateTimeFormat(INTL_LOCALE[lang], { day: "numeric", month: "short", year: "numeric" }).format(new Date(r.created_at));
  return (
    <Link href={localePath(lang, `/pieces/${r.handle}`)} className="group grid grid-cols-[5rem_1fr] gap-5 md:grid-cols-[6rem_1fr_auto]">
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        {r.image_url && <Image src={r.image_url} alt="" fill sizes="96px" className="object-cover" />}
      </div>
      <div className="min-w-0">
        <p className="acc-label text-muted">
          {a.intent[r.intent]} · {date}
          {r.sku ? ` · ${r.sku}` : ""}
        </p>
        <p className="acc-text mt-1.5 text-ink group-hover:underline">{r.title}</p>
        {r.price_amount != null && <Price price={{ amount: Number(r.price_amount), currencyCode: r.currency }} className="acc-text mt-1 block" />}
      </div>
      <p className="acc-label col-start-2 md:col-start-auto md:text-right" data-status={r.status}>
        {a.status[r.status]}
      </p>
    </Link>
  );
}

function Reservations({ list }: { list: Reservation[] }) {
  const { t } = useI18n();
  if (!list.length) return <Empty text={t.account.emptyReservations} />;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {list.map((r) => (
        <li key={r.id} className="py-6">
          <ReservationRow r={r} />
        </li>
      ))}
    </ul>
  );
}

function Wishlist() {
  const { lang, t } = useI18n();
  const { items } = useWishlist();
  if (!items.length) return <Empty text={t.account.emptyWishlist} />;
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
      {items.map((p) => (
        <li key={p.handle} className="relative text-center">
          <Link href={localePath(lang, `/pieces/${p.handle}`)} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden bg-sand">
              {p.image && <Image src={p.image.url} alt={p.image.alt} fill sizes="(min-width: 1024px) 22vw, 48vw" className="object-cover" />}
            </div>
            <p className="acc-label mx-auto mt-3 max-w-[26ch] text-ink">{p.title}</p>
            <Price price={p.price ?? null} className="acc-label mt-0.5 block" />
          </Link>
          <HeartToggle piece={p} className="absolute top-2 right-2" />
        </li>
      ))}
    </ul>
  );
}

function Gifts({ list, userId, onSent }: { list: GiftCard[]; userId: string; onSent: () => void }) {
  const { lang, t } = useI18n();
  const a = t.account;
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const money = (n: number, c: string) => `$${new Intl.NumberFormat(INTL_LOCALE[lang], { maximumFractionDigits: 0 }).format(n)} ${c}`;
  return (
    <div className="grid gap-14 md:grid-cols-2 md:gap-16">
      <div>
        {list.length ? (
          <ul className="divide-y divide-line border-y border-line">
            {list.map((g) => (
              <li key={g.id} className="flex items-baseline justify-between gap-4 py-5">
                <div>
                  <p className="acc-text text-ink">{money(Number(g.amount), g.currency)}</p>
                  <p className="acc-label mt-1 text-muted">
                    {[g.recipient_name, g.code].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="acc-label">{a.giftStatus[g.status]}</p>
                  {g.balance != null && (
                    <p className="acc-label mt-1 text-muted">
                      {a.giftBalance}: {money(Number(g.balance), g.currency)}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text={a.emptyGifts} />
        )}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          const amount = Number(f.get("amount"));
          const to = String(f.get("to") ?? "").trim();
          const sb = supabase();
          if (!sb || !(amount > 0)) return;
          setBusy(true);
          const { error } = await sb.from("gift_cards").insert({
            user_id: userId,
            amount,
            currency: "USD",
            recipient_name: to || null,
            recipient_email: String(f.get("to_email") ?? "").trim() || null,
            message: String(f.get("message") ?? "").trim() || null,
          });
          setBusy(false);
          if (error) return setMsg(a.errors.generic);
          setMsg(a.giftSent);
          form.reset();
          onSent();
          window.open(whatsappLink(a.giftWhatsapp(money(amount, "USD"), to)), "_blank", "noopener");
        }}
      >
        <h2 className="acc-label font-semibold">{a.giftTitle}</h2>
        <p className="acc-text mt-3">{a.giftLede}</p>
        <fieldset className="mt-6 flex flex-wrap gap-2">
          <legend className="acc-label mb-3 text-muted">{a.giftAmount}</legend>
          {[100, 200, 300, 500].map((v, i) => (
            <label key={v} className="acc-chip">
              <input type="radio" name="amount" value={v} defaultChecked={i === 1} className="sr-only" />
              <span>${v}</span>
            </label>
          ))}
        </fieldset>
        <label htmlFor={`${uid}-to`} className="acc-label mt-6 block text-muted">
          {a.giftTo}
        </label>
        <input id={`${uid}-to`} name="to" maxLength={120} className="acc-field" />
        <label htmlFor={`${uid}-te`} className="acc-label mt-6 block text-muted">
          {a.giftToEmail}
        </label>
        <input id={`${uid}-te`} name="to_email" type="email" maxLength={200} className="acc-field" />
        <label htmlFor={`${uid}-m`} className="acc-label mt-6 block text-muted">
          {a.giftMessage}
        </label>
        <textarea id={`${uid}-m`} name="message" maxLength={500} rows={3} className="acc-field resize-none" />
        <button type="submit" disabled={busy} className="acc-btn mt-8 w-full">
          {busy ? a.sending : a.giftSend}
        </button>
        <p aria-live="polite" className="acc-text mt-4 min-h-5">
          {msg}
        </p>
      </form>
    </div>
  );
}

function useSaver(onSaved: (p: Profile) => void) {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const save = async (id: string, patch: Partial<Profile>) => {
    const sb = supabase();
    if (!sb) return;
    setState("saving");
    const { data, error } = await sb.from("profiles").update(patch).eq("id", id).select("*").maybeSingle();
    if (error || !data) return setState("error");
    onSaved(data as Profile);
    setState("saved");
    window.setTimeout(() => setState("idle"), 2200);
  };
  return { state, save };
}

function Notifications({ profile, onSaved }: { profile: Profile; onSaved: (p: Profile) => void }) {
  const { t } = useI18n();
  const a = t.account;
  const { state, save } = useSaver(onSaved);
  const rows: { key: "notify_drops" | "notify_wishlist" | "notify_us_launch"; label: string }[] = [
    { key: "notify_drops", label: a.notify.drops },
    { key: "notify_wishlist", label: a.notify.wishlist },
    { key: "notify_us_launch", label: a.notify.us },
  ];
  return (
    <div className="mx-auto max-w-xl">
      <h2 className="acc-label font-semibold">{a.notifyTitle}</h2>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <li key={r.key}>
            <label className="flex min-h-14 cursor-pointer items-center justify-between gap-6 py-3">
              <span className="acc-text text-ink">{r.label}</span>
              <input
                type="checkbox"
                role="switch"
                checked={profile[r.key]}
                onChange={(e) => save(profile.id, { [r.key]: e.target.checked })}
                className="acc-switch"
              />
            </label>
          </li>
        ))}
      </ul>
      <p className="acc-text mt-4 text-muted">
        {a.notifyNote} <span aria-live="polite">{state === "saved" ? `· ${a.saved}` : state === "error" ? `· ${a.errors.generic}` : ""}</span>
      </p>
    </div>
  );
}

function Details({ profile, onSaved }: { profile: Profile; onSaved: (p: Profile) => void }) {
  const { t } = useI18n();
  const a = t.account;
  const uid = useId();
  const { state, save } = useSaver(onSaved);
  const fields: { name: keyof Profile; label: string; auto: string; type?: string }[] = [
    { name: "first_name", label: a.firstName, auto: "given-name" },
    { name: "last_name", label: a.lastName, auto: "family-name" },
    { name: "phone", label: a.phone, auto: "tel", type: "tel" },
    { name: "city", label: a.city, auto: "address-level2" },
    { name: "country", label: a.country, auto: "country-name" },
  ];
  return (
    <form
      className="mx-auto max-w-xl"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const val = (k: string) => String(f.get(k) ?? "").trim() || null;
        save(profile.id, {
          first_name: val("first_name"),
          last_name: val("last_name"),
          phone: val("phone"),
          city: val("city"),
          country: val("country"),
          lang: f.get("lang") === "es" ? "es" : "en",
        });
      }}
    >
      <div className="grid gap-x-6 sm:grid-cols-2">
        {fields.map((fl) => (
          <div key={fl.name} className="mt-6">
            <label htmlFor={`${uid}-${fl.name}`} className="acc-label block text-muted">
              {fl.label}
            </label>
            <input
              id={`${uid}-${fl.name}`}
              name={fl.name}
              type={fl.type ?? "text"}
              autoComplete={fl.auto}
              maxLength={80}
              defaultValue={(profile[fl.name] as string | null) ?? ""}
              className="acc-field"
            />
          </div>
        ))}
        <div className="mt-6">
          <label htmlFor={`${uid}-lang`} className="acc-label block text-muted">
            {a.language}
          </label>
          <select id={`${uid}-lang`} name="lang" defaultValue={profile.lang} className="acc-field">
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </div>
      </div>
      <button type="submit" disabled={state === "saving"} className="acc-btn mt-10 w-full sm:w-auto sm:px-14">
        {state === "saving" ? a.saving : state === "saved" ? a.saved : a.save}
      </button>
      {state === "error" && <p className="acc-text mt-4 text-velvet">{a.errors.generic}</p>}
    </form>
  );
}

function Empty({ text }: { text: string }) {
  const { lang, t } = useI18n();
  return (
    <div className="py-10 text-center">
      <p className="acc-text mx-auto max-w-[40ch]">{text}</p>
      <Link href={localePath(lang, "/shop")} className="acc-link mt-6 inline-block">
        {t.account.shop}
      </Link>
    </div>
  );
}
