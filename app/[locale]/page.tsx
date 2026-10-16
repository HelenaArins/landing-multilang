
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import WorkingLanguages from "@/components/WorkingLanguages";
import ContactSection from "@/components/ContactSection";

export default function HomePage() {
  return (
    <>
      <Header />

      <main>
        <Hero />
        <Services />
        <WorkingLanguages />

        <section
          id="testimonials"
          className="min-h-64 bg-[#06182a] px-6 py-20 text-white"
        >
          <h2 className="text-center text-3xl font-bold">
            Testimonials
          </h2>
        </section>
        <ContactSection />

      </main>
    </>
  );
}
