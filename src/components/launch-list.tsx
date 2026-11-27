import { LaunchListForm } from "@/components/launch-list-form";
import { getI18n } from "@/lib/locale-server";
import { whatsappLink } from "@/lib/site";

/**
 * "Join the Circle" / US launch list: email sign-up (see app/actions/launch-list.ts
 * for where emails go) with WhatsApp as the alternative. Centred, house style.
 */
export async function LaunchList({ source = "site" }: { source?: string }) {
  const { t } = await getI18n();
  return (
    <section id="launch-list" className="scroll-mt-24 bg-onyx text-marfil">
      <div data-reveal className="container-site flex flex-col items-center py-24 text-center md:py-32">
        <p className="eyebrow !text-marfil/55">{t.launch.eyebrow}</p>
        <h2 className="display-md mt-5 max-w-[18ch]">{t.launch.title}</h2>
        <p className="mt-6 max-w-md text-[0.9375rem] leading-relaxed text-marfil/65">{t.launch.body}</p>
        <div className="mt-10 flex w-full justify-center text-left">
          <LaunchListForm source={source} whatsappHref={whatsappLink(t.whatsapp.launchList)} />
        </div>
      </div>
    </section>
  );
}
