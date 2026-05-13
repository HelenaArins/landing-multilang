import {useTranslations} from 'next-intl';
import Image from 'next/image';

export default function Hero() {
  const t = useTranslations('hero');

  return (
    <section className="py-24 px-6 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">

        {/* TEXT */}
        <div>
          <h1 className="text-5xl font-bold text-gray-900 leading-tight">
            {t('title')}
          </h1>

          <p className="mt-6 text-lg text-gray-600">
            {t('subtitle')}
          </p>

          <div className="mt-8 flex gap-4">
            <button className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition">
              {t('cta')}
            </button>

            <button className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-100 transition">
              {t('learn')}
            </button>
          </div>
        </div>

        {/* IMAGE */}
        <div className="flex justify-center">
          <Image
            src="/hero-image.jpg"
            alt="Hero illustration"
            width={500}
            height={400}
            className="rounded-xl shadow-lg"
          />
        </div>

      </div>
    </section>
  );
}