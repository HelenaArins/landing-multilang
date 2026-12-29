
	import Header from "@/components/Header";
	import { getTranslations } from "next-intl/server";

	const valueKeys = [
		"excellence",
		"integrity",
		"innovation",
		"fairness",
		"diversity",
		"client",
		"sustainability",
	] as const;

	export default async function AboutPage() {
		const t = await getTranslations("about");

		return (
			<>
				<Header />

				<main className="min-h-screen bg-[#061b30] px-6 py-20 text-white">
					<div className="mx-auto max-w-6xl">
						<header className="mb-16 text-center">
							<p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-sky-400">
								GoodSpot | More Than Words
							</p>

							<h1 className="text-4xl font-bold md:text-5xl">
								{t("title")}
							</h1>

							<p className="mt-5 text-xl text-sky-200">
								{t("description")}
							</p>
						</header>

						<section className="mb-16 rounded-2xl border border-sky-800 bg-[#0b2945] p-8 md:p-12">
							<h2 className="mb-6 text-3xl font-semibold">
								{t("essenceTitle")}
							</h2>

							<div className="space-y-5 leading-8 text-slate-200">
								<p>{t("essenceIntro")}</p>
								<p>{t("essenceDescription")}</p>
								<p className="font-semibold text-sky-300">
									{t("essenceClosing")}
								</p>
							</div>
						</section>

						<div className="mb-20 grid gap-6 md:grid-cols-2">
							<section className="rounded-2xl border border-sky-800 bg-[#0b2945] p-8">
								<h2 className="mb-5 text-2xl font-semibold text-sky-300">
									{t("missionTitle")}
								</h2>

								<p className="mb-4 leading-7 text-slate-200">
									{t("mission")}
								</p>

								<p className="leading-7 text-slate-200">
									{t("missionContinuation")}
								</p>
							</section>

							<section className="rounded-2xl border border-sky-800 bg-[#0b2945] p-8">
								<h2 className="mb-5 text-2xl font-semibold text-sky-300">
									{t("visionTitle")}
								</h2>

								<p className="mb-4 leading-7 text-slate-200">
									{t("vision")}
								</p>

								<p className="leading-7 text-slate-200">
									{t("visionContinuation")}
								</p>
							</section>
						</div>

						<section>
							<h2 className="mb-10 text-center text-3xl font-bold">
								{t("valuesTitle")}
							</h2>

							<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
								{valueKeys.map((key) => (
									<article
										key={key}
										className="rounded-2xl border border-sky-800 bg-[#0b2945] p-7"
									>
										<h3 className="mb-4 text-xl font-semibold text-sky-300">
											{t(`values.${key}.title`)}
										</h3>

										<p className="leading-7 text-slate-200">
											{t(`values.${key}.description`)}
										</p>
									</article>
								))}
							</div>
						</section>
					</div>
				</main>
			</>
		);
	}
