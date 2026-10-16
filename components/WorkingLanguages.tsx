
import { useTranslations } from "next-intl";
import { ArrowLeftRight, Globe2 } from "lucide-react";

export default function WorkingLanguages() {
  const t = useTranslations("languages");

  const languages = [
    { code: "en", flag: "🇬🇧" },
    { code: "pt", flag: "🇧🇷" },
    { code: "es", flag: "🇪🇸" }
  ] as const;

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#06182b] via-[#103553] to-[#06182b] px-6 py-20 text-white">

      {/* Background decorative elements */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">

        {/* Heading */}
        <div className="mb-14 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-300">
            {t("label")}
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">
            {t("title")}
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-slate-300">
            {t("description")}
          </p>
        </div>

        {/* Language list */}
        <div className="flex flex-wrap items-center justify-center gap-5 md:gap-12">
          {languages.map((language, index) => (
            <div
              key={language.code}
              className="flex items-center gap-5 md:gap-12"
            >
              <div className="group flex min-w-24 flex-col items-center gap-4">
                <span className="text-sm font-medium uppercase tracking-[0.25em] text-sky-100">
                  {t(language.code)}
                </span>

                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-sky-400/30 bg-white/10 text-5xl shadow-lg shadow-sky-900/30 transition duration-300 group-hover:scale-110 group-hover:border-sky-300">
                  <span role="img" aria-label={t(language.code)}>
                    {language.flag}
                  </span>
                </div>
              </div>

              {index < languages.length - 1 && (
                <ArrowLeftRight
                  className="hidden text-sky-300/70 md:block"
                  size={28}
                  strokeWidth={1.3}
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>

        {/* Bottom caption */}
        <div className="mt-16 flex items-center justify-center gap-3 text-sky-200/70">
          <Globe2 size={19} aria-hidden="true" />
          <p className="text-sm tracking-wide">
            {t("footer")}
          </p>
        </div>
      </div>
    </section>
  );
}
