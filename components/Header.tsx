
"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";

const translations = {
  pt: {
    services: "Serviços",
    about: "Sobre",
    testimonials: "Depoimentos",
    contact: "Contato",
    whoWeAre: "Quem somos",
    terms: "Termos de serviço",
  },
  en: {
    services: "Services",
    about: "About",
    testimonials: "Testimonials",
    contact: "Contact",
    whoWeAre: "About us",
    terms: "Terms of Service",
  },
  es: {
    services: "Servicios",
    about: "Nosotros",
    testimonials: "Testimonios",
    contact: "Contacto",
    whoWeAre: "Quiénes somos",
    terms: "Términos de servicio",
  },
};

export default function Header() {
  const locale = useLocale() as "pt" | "en" | "es";
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const t = translations[locale];

  function changeLanguage(language: string) {
    const segments = pathname.split("/");
    segments[1] = language;

    router.push(segments.join("/"));
  }

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("light-mode", !next);
  }

  return (
    <header className="relative z-50 border-b border-white/10 bg-[#030b15] text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-5 lg:px-12">

        {/* Logo */}
        <Link href={`/${locale}`} className="flex shrink-0 items-center">
          <Image
            src="/goodspot-logo.png"
            alt="GoodSpot | More Than Words"
            width={1000}
            height={700}
            priority
            className="h-auto w-[230px] object-contain sm:w-[390px] lg:w-[500px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-5 text-sm lg:flex">
          <Link href={`/${locale}#services`} className="hover:text-sky-300">
            {t.services}
          </Link>

          <Link href={`/${locale}/about`} className="hover:text-sky-300">
            {t.whoWeAre}
          </Link>

          <Link href={`/${locale}#testimonials`} className="hover:text-sky-300">
            {t.testimonials}
          </Link>

          <Link href={`/${locale}#contact`} className="hover:text-sky-300">
            {t.contact}
          </Link>

          <Link href={`/${locale}/terms`} className="hover:text-sky-300">
            {t.terms}
          </Link>
        </nav>


        {/* Settings */}
        <div className="hidden items-center gap-5 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full border border-slate-600 px-3 py-1 hover:border-sky-400"
          >
            {darkMode ? "☾" : "☀"}
          </button>

          <div className="flex gap-3 text-sm">
            {(["en", "es", "pt"] as const).map((language) => (
              <button
                type="button"
                key={language}
                onClick={() => changeLanguage(language)}
                className={
                  locale === language
                    ? "font-bold text-sky-300"
                    : "text-slate-400 hover:text-white"
                }
              >
                {language.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Menu */}
        <button
          type="button"
          className="text-2xl lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-5 border-t border-white/10 bg-[#030b15] px-6 py-6 lg:hidden">
          <Link href={`/${locale}#services`} onClick={() => setMenuOpen(false)}>
            {t.services}
          </Link>
          <Link href={`/${locale}/about`} onClick={() => setMenuOpen(false)}>
            {t.whoWeAre}
          </Link>
          <Link
            href={`/${locale}/terms`}
            onClick={() => setMenuOpen(false)}
          >
            {t.terms}
          </Link>
          <Link href={`/${locale}#testimonials`} onClick={() => setMenuOpen(false)}>
            {t.testimonials}
          </Link>
          <Link href={`/${locale}#contact`} onClick={() => setMenuOpen(false)}>
            {t.contact}
          </Link>

          <div className="flex items-center gap-5 border-t border-white/10 pt-4">
            <button type="button" onClick={toggleTheme}>
              {darkMode ? "☾" : "☀"}
            </button>
            {(["pt", "en", "es"] as const).map((language) => (
              <button
                type="button"
                key={language}
                onClick={() => {
                  changeLanguage(language);
                  setMenuOpen(false);
                }}
                className={locale === language ? "text-sky-300" : "text-slate-400"}
              >
                {language.toUpperCase()}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
