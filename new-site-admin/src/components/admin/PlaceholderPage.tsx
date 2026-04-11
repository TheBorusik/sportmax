export function PlaceholderPage({
  title,
  hint = "Раздел пока без полного экрана: маршрут добавлен для навигации. Логику перенесём при необходимости.",
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div className="page__main w-full max-w-3xl">
      <section className="page__section rounded-2xl border border-white/10 bg-white/5 p-6">
        <h1 className="page__title">{title}</h1>
        <p className="page__desc mt-2">{hint}</p>
      </section>
    </div>
  );
}
