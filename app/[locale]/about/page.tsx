
import Header from "@/components/Header";
import { getTranslations } from "next-intl/server";

export default async function AboutPage() {
  const t = await getTranslations("about");

  const items = [
    { title: t("missionTitle"), description: t("mission") },
    { title: t("visionTitle"), description: t("vision") },
    { title: t("valuesTitle"), description: t("values") },
  ];

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#030b15] px-6 py-24 text-white">
        <div className="mx-auto max-w-6xl">

          <div className="mb-16 text-center">
            <span className="text-sm uppercase tracking-[0.3em] text-sky-300">
              GOODSPOT — MORE THAN WORDS
            </span>

            <h1 className="mt-5 text-5xl font-bold">
              {t("title")}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
              {t("description")}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-sky-900/70 bg-[#0b2035] p-8 shadow-xl"
              >
                <h2 className="mb-5 text-2xl font-semibold text-sky-300">
                  {item.title}
                </h2>

                <p className="leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

        </div>
      </main>
    </>
  );
}
