
	import Header from "@/components/Header";
	import { getTranslations } from "next-intl/server";

	const sectionKeys = [
		"controller",
		"collectedData",
		"purposes",
		"security",
		"sharing",
		"retention",
		"rights",
		"technologies",
		"updates",
	] as const;

	export default async function PrivacyPage() {
		const t = await getTranslations("privacy");

		return (
			<>
				<Header />

				<main className="min-h-screen bg-[#061b30] px-6 py-20 text-white">
					<div className="mx-auto max-w-4xl">
						<header className="mb-14 text-center">
							<p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-sky-400">
								GoodSpot | More Than Words
							</p>

							<h1 className="text-4xl font-bold md:text-5xl">
								{t("title")}
							</h1>

							<p className="mt-6 leading-8 text-slate-300">
								{t("intro")}
							</p>
						</header>

						<div className="space-y-6">
							{sectionKeys.map((key, index) => (
								<section
									key={key}
									className="rounded-2xl border border-sky-800 bg-[#0b2945] p-8"
								>
									<h2 className="mb-5 text-2xl font-semibold text-sky-300">
										{index + 1}. {t(`sections.${key}.title`)}
									</h2>

									<div className="whitespace-pre-line leading-8 text-slate-200">
										{t(`sections.${key}.content`)}
									</div>
								</section>
							))}
						</div>

						<p className="mt-14 text-center text-sky-200">
							{t("closing")}
						</p>
					</div>
				</main>
			</>
		);
	}
