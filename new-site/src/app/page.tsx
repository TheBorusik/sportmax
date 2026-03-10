import { ExampleSlider } from "@/components/example-slider/ExampleSlider";

/**
 * Главная страница приложения.
 * Использует BEM-именование и демонстрирует слайдер на Swiper.
 */
export default function Home() {
  return (
    <div className="page page--home">
      <main className="page__main">
        <section className="page__section">
          <h1 className="page__title">Sportmax — Next.js</h1>
          <p className="page__desc">
            Проект на Next.js 16, TypeScript, Tailwind CSS, Swiper.
            Картинки автоматически конвертируются в WebP/AVIF при сборке.
          </p>
          <ExampleSlider />
        </section>
      </main>
    </div>
  );
}
