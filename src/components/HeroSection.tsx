
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  ShoppingBasket,
} from "lucide-react";

const slides = [
  {
    id: 1,
    eyebrow: "FRESHNESS YOU CAN TRUST",
    title: "Fresh Food,\nHealthy Life.",
    description:
      "Discover fresh fruits, vegetables and daily groceries from trusted local stores. Quality groceries delivered right to your doorstep.",
    button: "Shop Fresh Products",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=2000&q=85",
    badge: "100% Fresh Choices",
  },
  {
    id: 2,
    eyebrow: "NATURE'S BEST FOR YOU",
    title: "Eat Fresh,\nLive Better.",
    description:
      "Bring home nature's goodness with carefully selected fresh produce and quality everyday essentials.",
    button: "Explore Categories",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=2000&q=85",
    badge: "Healthy Everyday",
  },
  {
    id: 3,
    eyebrow: "GROCERY SHOPPING MADE EASY",
    title: "Your Groceries,\nYour Way.",
    description:
      "Save time and shop smarter. Find great deals, order your essentials and enjoy convenient home delivery.",
    button: "Start Shopping",
    image:
      "https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=2000&q=85",
    badge: "Easy & Convenient",
  },
];

const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 6000);

    return () => clearInterval(interval);
  }, []);

  const activeSlide = slides[currentSlide];

  return (
    <section className="relative overflow-hidden bg-[#FAF8F2]">
      <div className="relative min-h-[540px] sm:min-h-[590px] lg:min-h-[650px]">

        {/* Background Image */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('${activeSlide.image}')`,
            }}
          />
        </AnimatePresence>

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#102D20]/90 via-[#102D20]/70 to-[#102D20]/10" />

        {/* Content */}
        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-7xl items-center px-5 py-16 sm:min-h-[590px] sm:px-8 lg:min-h-[650px] lg:px-10">

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, x: -35 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-2xl text-white"
            >
              {/* Eyebrow */}
              <div className="mb-6 flex items-center gap-2">
                <Leaf size={17} className="text-[#C5A46D]" />
                <span className="text-xs font-bold tracking-[3px] text-[#D9E5D4] sm:text-sm">
                  {activeSlide.eyebrow}
                </span>
              </div>

              {/* Heading */}
              <h1 className="whitespace-pre-line text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                {activeSlide.title}
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-xl text-sm leading-7 text-white/85 sm:text-base sm:leading-8">
                {activeSlide.description}
              </p>

              {/* Badge */}
              <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#A3B18A]" />
                <span className="text-xs font-medium tracking-wide text-white">
                  {activeSlide.badge}
                </span>
              </div>

              {/* Button */}
              <div className="mt-9">
                <Link
                  href="/shop"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#C5A46D] px-7 py-4 text-sm font-bold text-[#26352B] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#D4B77F] hover:shadow-xl sm:px-8"
                >
                  <ShoppingBasket size={19} />
                  {activeSlide.button}
                  <ArrowRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Previous / Next Buttons */}
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition hover:bg-white hover:text-[#1B4332] sm:left-6 sm:h-12 sm:w-12"
        >
          <ChevronLeft size={24} />
        </button>

        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition hover:bg-white hover:text-[#1B4332] sm:right-6 sm:h-12 sm:w-12"
        >
          <ChevronRight size={24} />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                currentSlide === index
                  ? "w-9 bg-[#C5A46D]"
                  : "w-2.5 bg-white/60 hover:bg-white"
              }`}
            />
          ))}
        </div>

        {/* Slide Counter */}
        <div className="absolute bottom-7 right-6 z-20 hidden text-sm font-semibold tracking-widest text-white/80 sm:block">
          0{currentSlide + 1}
          <span className="mx-2 text-white/40">/</span>
          0{slides.length}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
