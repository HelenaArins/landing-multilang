
"use client";

import { useTranslations } from "next-intl";
import {
  Languages,
  SearchCheck,
  AudioLines,
  ArrowRight
} from "lucide-react";

export default function Services() {
  const t = useTranslations("services");

  const services = [
    {
      id: "translation",
      icon: Languages,
      tags: ["manuals", "academic", "contracts", "reports"]
    },
    {
      id: "revision",
      icon: SearchCheck,
      tags: ["proofreading", "terminology", "localization", "qa"]
    },
    {
      id: "audiovisual",
      icon: AudioLines,
      tags: ["subtitles", "transcription", "burnedIn", "accessibility"]
    }
  ] as const;

  return (
    <section
      id="services"
      className="bg-gradient-to-b from-[#f8fafc] to-[#eaf2f7] px-6 py-24 text-slate-900"
    >
      <div className="mx-auto max-w-7xl">

        {/* Section heading */}
        <div className="mb-14 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-sky-700">
            {t("label")}
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">
            {t("title")}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            {t("description")}
          </p>
        </div>

        {/* Service cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <article
                key={service.id}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-sky-300 hover:shadow-xl"
              >
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                  <Icon size={30} strokeWidth={1.7} />
                </div>

                <h3 className="text-xl font-bold text-slate-900">
                  {t(`${service.id}.title`)}
                </h3>

                <p className="mt-2 text-xs font-medium text-sky-700">
                  {t(`${service.id}.subtitle`)}
                </p>

                <p className="mt-6 flex-1 leading-relaxed text-slate-600">
                  {t(`${service.id}.description`)}
                </p>

                <div className="my-6 border-t border-slate-200" />

                <div className="flex flex-wrap gap-2">
                  {service.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                    >
                      {t(`tags.${tag}`)}
                    </span>
                  ))}
                </div>

                <a
                  href="#contact"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 transition group-hover:gap-3"
                >
                  {t("learnMore")}
                  <ArrowRight size={17} />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
