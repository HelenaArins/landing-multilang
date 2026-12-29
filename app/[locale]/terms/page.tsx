
import Header from "@/components/Header";
import { getTranslations } from "next-intl/server";

const sectionKeys = [
  "services",
  "quotes",
  "contracts",
  "clientResponsibilities",
  "quality",
  "confidentiality",
  "intellectualProperty",
  "changes",
  "liability",
  "general",
] as const;

export default async function TermsPage() {
  const t = await getTranslations("terms");

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#061b30] px-6 py-20 text-white">
        <div className="mx-auto max-w-5xl">
          <div className="mb-14 text-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">
              GoodSpot | More Than Words
            </p>

            <h1 className="mb-6 text-4xl font-bold md:text-5xl">
              {t("title")}
            </h1>

            <p className="mx-auto max-w-3xl whitespace-pre-line text-lg leading-relaxed text-slate-300">
              {t("intro")}
            </p>
          </div>

          <div className="space-y-6">
            {sectionKeys.map((key, index) => (
              <section
                key={key}
                className="rounded-2xl border border-sky-900 bg-[#0b2945] p-7 md:p-9"
              >
                <h2 className="mb-5 text-xl font-semibold text-sky-300 md:text-2xl">
                  {index + 1}. {t(`sections.${key}.title`)}
                </h2>

                <p className="whitespace-pre-line leading-8 text-slate-300">
                  {t(`sections.${key}.content`)}
                </p>
              </section>
            ))}
          </div>

          <p className="mt-14 text-center text-lg italic text-sky-300">
            {t("closing")}
          </p>
        </div>
      </main>
    </>
  );
}
