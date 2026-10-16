
import Header from "@/components/Header";
import { getTranslations } from "next-intl/server";

export default async function TermsPage() {
  const t = await getTranslations("terms");

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#030b15] px-6 py-20 text-white">
        <div className="mx-auto max-w-4xl">

          <h1 className="text-4xl font-bold">
            {t("title")}
          </h1>

          <p className="mt-5 text-slate-400">
            {t("intro")}
          </p>

          <div className="mt-12 space-y-10">
            {["services", "quotes", "files", "privacy"].map((key) => (
              <section key={key}>
                <h2 className="text-2xl font-semibold text-sky-300">
                  {t(`${key}Title`)}
                </h2>

                <p className="mt-4 leading-8 text-slate-300">
                  {t(`${key}Description`)}
                </p>
              </section>
            ))}
          </div>

        </div>
      </main>
    </>
  );
}
