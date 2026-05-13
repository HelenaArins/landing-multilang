import Hero from '@/components/Hero';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function HomePage() {
  return (
    <main>
      <LanguageSwitcher />
      <Hero />
    </main>
  );
}