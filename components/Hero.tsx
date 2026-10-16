
import { useTranslations } from "next-intl";
import Link from "next/link";

export default function Hero() {
  const t = useTranslations("hero");

  return (
    <section
      className="relative isolate flex min-h-[560px] items-center overflow-hidden bg-[#030b15] bg-cover bg-center text-white"
      style={{
        backgroundImage: "url('/fundo.jpeg')"
      }}
    >
      {/* Overlay para melhorar a leitura */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#030b15] via-[#030b15]/95 to-[#030b15]/20" />

      <div className="mx-auto w-full max-w-7xl px-6 py-24 lg:px-12">
        <div className="max-w-2xl">

          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-300">
            GOODSPOT — MORE THAN WORDS
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            {t("title")}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            {t("subtitle")}
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="#contact"
              className="rounded-lg bg-gradient-to-r from-sky-700 to-sky-500 px-7 py-4 font-medium text-white shadow-lg shadow-sky-950/30 transition hover:from-sky-600 hover:to-sky-400"
            >
              {t("cta")} →
            </Link>

            <Link
              href="#services"
              className="rounded-lg border border-sky-400/50 px-7 py-4 font-medium text-white transition hover:bg-white/10"
            >
              {t("learn")} →
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
