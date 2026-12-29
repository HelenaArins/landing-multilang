
	import Link from "next/link";
	import { useLocale } from "next-intl";

	export default function Footer() {
		const locale = useLocale();

		const labels = {
			pt: {
				privacy: "Política de Privacidade",
				terms: "Termos de Serviço",
				contact: "Contato",
				rights: "Todos os direitos reservados.",
			},
			en: {
				privacy: "Privacy Policy",
				terms: "Terms of Service",
				contact: "Contact",
				rights: "All rights reserved.",
			},
			es: {
				privacy: "Política de Privacidad",
				terms: "Términos de Servicio",
				contact: "Contacto",
				rights: "Todos los derechos reservados.",
			},
		};

		const t = labels[locale as keyof typeof labels] ?? labels.pt;

		return (
			<footer className="border-t border-sky-900 bg-[#06182a] px-6 py-10 text-white">
				<div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
					<div className="text-center md:text-left">
						<p className="text-lg font-bold tracking-widest">
							✦ GOODSPOT
						</p>
						<p className="text-xs uppercase tracking-[0.2em] text-sky-300">
							More Than Words
						</p>
					</div>

					<nav aria-label="Footer" className="flex flex-wrap justify-center gap-6 text-sm text-slate-300">
						<Link href={`/${locale}/privacy`} className="transition hover:text-sky-300">
							{t.privacy}
						</Link>

						<Link href={`/${locale}/terms`} className="transition hover:text-sky-300">
							{t.terms}
						</Link>

						<Link href={`/${locale}#contact`} className="transition hover:text-sky-300">
							{t.contact}
						</Link>
					</nav>
				</div>

				<div className="mx-auto mt-8 max-w-6xl border-t border-sky-900 pt-6 text-center text-xs text-slate-400">
					© {new Date().getFullYear()} GoodSpot | More Than Words. {t.rights}
				</div>
			</footer>
		);
	}
