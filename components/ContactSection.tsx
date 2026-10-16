
import { useTranslations } from "next-intl";
import { Zap, Users, ShieldCheck } from "lucide-react";
import QuoteForm from "@/components/forms/QuoteForm";

export default function ContactSection() {
  const t = useTranslations("quote");

  const benefits = [
    { icon: Zap, title: t("fastTitle"), text: t("fastText") },
    { icon: Users, title: t("tailoredTitle"), text: t("tailoredText") },
    { icon: ShieldCheck, title: t("secureTitle"), text: t("secureText") }
  ];

  return (
    <section
      id="contact"
      className="bg-gradient-to-br from-[#061525] via-[#0b3150] to-[#061525] px-6 py-24 text-white"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-sky-300">
            {t("label")}
          </span>

          <h2 className="mt-6 text-4xl font-bold leading-tight md:text-6xl">
            {t("title")}
          </h2>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
            {t("subtitle")}
          </p>

          <div className="mt-12 space-y-8">
            {benefits.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-5">
                <div className="rounded-full border border-sky-500 p-3 text-sky-300">
                  <Icon size={25} />
                </div>

                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-slate-300">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <QuoteForm />
      </div>
    </section>
  );
}
