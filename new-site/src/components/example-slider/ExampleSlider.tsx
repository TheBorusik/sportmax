"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import Image from "next/image";
import { block, element, cn } from "@/lib/bem";
import "swiper/css";
import "swiper/css/pagination";

const BLOCK = "example-slider";

interface Slide {
  id: string;
  title: string;
  image: string;
  alt: string;
}

const slides: Slide[] = [
  {
    id: "1",
    title: "Слайд 1",
    image: "/next.svg",
    alt: "Slide 1",
  },
  {
    id: "2",
    title: "Слайд 2",
    image: "/vercel.svg",
    alt: "Slide 2",
  },
];

/**
 * Пример слайдера на Swiper с BEM и Tailwind.
 * Картинки автоматически оптимизируются Next.js (WebP/AVIF при сборке).
 */
export function ExampleSlider() {
  return (
    <div className={cn(block(BLOCK), "w-full max-w-2xl mx-auto")}>
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={24}
        slidesPerView={1}
        autoplay={{ delay: 3000 }}
        pagination={{ clickable: true }}
        className={cn(element(BLOCK, "swiper"), "pb-8")}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id} className={element(BLOCK, "slide")}>
            <div
              className={cn(
                element(BLOCK, "slide-inner"),
                "p-4 rounded-lg bg-zinc-100"
              )}
            >
              <div
                className={cn(
                  element(BLOCK, "slide-img-wrap"),
                  "relative w-full aspect-video overflow-hidden rounded"
                )}
              >
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  width={400}
                  height={200}
                  className={cn(element(BLOCK, "slide-img"), "object-contain")}
                />
              </div>
              <h3
                className={cn(
                  element(BLOCK, "slide-title"),
                  "mt-3 text-lg font-semibold"
                )}
              >
                {slide.title}
              </h3>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
