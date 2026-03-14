"use client";

import { useState } from "react";
import Image from "next/image";
import { Dumbbell, Wine, HeartPulse, Users, ArrowRight } from "lucide-react";
import { HeroSliderRight } from "./HeroSliderRight";
import "./HeroSlider.css";

interface Slide {
  id: number;
  title: string;
  image: string;
  icon: typeof Dumbbell;
}

const slides: Slide[] = [
  { id: 0, title: "Тренажерный зал", image: "/images/hero/slide-1.jpg", icon: Dumbbell },
  { id: 1, title: "Бар", image: "/images/hero/slide-2.jpg", icon: Wine },
  { id: 2, title: "Кардио зона", image: "/images/hero/slide-3.jpg", icon: HeartPulse },
  { id: 3, title: "Групповые тренировки", image: "/images/hero/slide-4.jpg", icon: Users },
];

/**
 * Полноэкранный hero-слайдер по макету Figma (node 220-439).
 * Слева: вертикальная колонка иконок-переключателей + заголовок.
 * Справа: карточки (м², метров), спецпредложение, кнопка «Пробная тренировка».
 */
export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = slides[activeIndex];

  return (
    <section className="hero-slider relative min-h-[900px] w-full overflow-hidden bg-[#1b1c24]">
      {/* Фоновые изображения — плавный кроссфейд + лёгкий zoom */}
      <div className="hero-slider__bg absolute inset-0 z-0">
        {slides.map((s, i) => (
          <div
            key={s.id}
            className={`hero-slider__slide-bg ${i === activeIndex ? "hero-slider__slide-bg--active" : ""}`}
            aria-hidden={i !== activeIndex}
          >
            <Image
              src={s.image}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className="object-cover"
            />
          </div>
        ))}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 55rem 55rem at 50% 55%, rgba(15,39,81,0.49) 0%, rgba(7,19,40,0.74) 50%, rgba(0,0,0,1) 100%)",
          }}
          aria-hidden
        />
      </div>

      <div className="hero-slider__content relative z-10 flex min-h-[900px] w-full flex-col lg:flex-row lg:items-center lg:justify-between">
        {/* Иконки: мобила — по центру внизу под кнопкой; десктоп — слева */}
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-row justify-center gap-3 lg:bottom-[5%] lg:left-12 lg:translate-x-0 lg:flex-col lg:gap-5 xl:left-[60px]">
          {slides.map((s, i) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={`flex size-14 shrink-0 items-center justify-center rounded-2xl transition-colors lg:size-[100px] ${
                  i === activeIndex
                    ? "bg-[#0451de]"
                    : "bg-[rgba(103,103,103,0.2)] hover:bg-[rgba(103,103,103,0.35)]"
                }`}
                aria-label={`Переключить на ${s.title}`}
                aria-current={i === activeIndex ? "true" : undefined}
              >
                <Icon className="size-6 text-white lg:size-10" strokeWidth={1.5} />
              </button>
            );
          })}
        </div>

        {/* Центр: заголовок и подзаголовок — плавное появление */}
        <div
          key={activeIndex}
          className="hero-slider__content-animate flex flex-1 flex-col justify-center pl-6 pr-6 pt-20 pb-16 lg:pl-56 lg:pt-24 xl:pl-72"
        >
          <h1 className="text-4xl font-medium text-white md:text-5xl lg:text-[64px]">
            {slide.title}
          </h1>
          <p className="mt-4 text-xl text-white lg:text-2xl">{slide.title}</p>
        </div>
          <HeroSliderRight />

      </div>
    </section>
  );
}
