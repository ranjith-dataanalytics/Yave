
"use client";

import { useEffect, useState } from "react";

const slides = [
  {
    title: "Antique Jewellery",
    subtitle: "Elegance that tells a story",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1600",
  },
  {
    title: "Fashion Jewellery",
    subtitle: "Style made beautiful",
    image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1600",
  },
  {
    title: "Timeless Collections",
    subtitle: "Jewellery for every occasion",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1600",
  },
  {
    title: "Beautiful Details",
    subtitle: "Make every moment special",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1600",
  },
  {
    title: "Discover YAVE",
    subtitle: "Your style, your elegance",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1600",
  },
];

const categories = [
  {
    name: "Antique Jewels",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=700",
    link: "/categories/antique-jewels",
  },
  {
    name: "Anti-Tarnished Jewels",
    image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=700",
    link: "/categories/anti-tarnished-jewels",
  },
  {
    name: "Fashion Jewels",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700",
    link: "/categories/fashion-jewels",
  },
  {
    name: "Baby Jewels",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=700",
    link: "/categories/baby-jewels",
  },
  {
    name: "Hair Accessories",
    image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=700",
    link: "/categories/hair-accessories",
  },
];

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [liked, setLiked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide((current) =>
      (current - 1 + slides.length) % slides.length
    );
  };

  return (
    <main className="min-h-screen bg-[#fffafd] text-[#35232d]">

      {/* Announcement bar */}
      <div className="overflow-hidden bg-[#bd8fa5] py-3 text-white">
        <div className="animate-marquee whitespace-nowrap text-center text-sm tracking-[0.15em]">
          ✧ FREE SHIPPING ON SELECTED ORDERS ✧
          &nbsp;&nbsp;&nbsp;&nbsp;
          ✧ WELCOME TO YAVE JEWELS ✧
          &nbsp;&nbsp;&nbsp;&nbsp;
          ✧ BEAUTY IN EVERY DETAIL ✧
          &nbsp;&nbsp;&nbsp;&nbsp;
        </div>
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#f0dce5] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-3xl"
            aria-label="Open menu"
          >
            {menuOpen ? "×" : "☰"}
          </button>

          <a href="/" className="text-center">
            <h1 className="font-serif text-3xl tracking-[0.22em] text-[#9e6682] md:text-4xl">
              YAVE
            </h1>
            <p className="text-[9px] tracking-[0.35em] text-[#967786]">
              JEWELS
            </p>
          </a>

          <div className="flex items-center gap-5 text-2xl">
            <button aria-label="Search">⌕</button>
            <a href="/cart" aria-label="Shopping bag">♧</a>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-[#f0dce5] bg-white px-8 py-5">
            <div className="flex flex-col gap-4 text-sm tracking-widest">
              <a href="/">HOME</a>
              {categories.map((category) => (
                <a key={category.name} href={category.link}>
                  {category.name.toUpperCase()}
                </a>
              ))}
              <a href="#contact">CONTACT</a>
            </div>
          </div>
        )}
      </header>

      {/* Hero carousel */}
      <section className="relative w-full overflow-hidden bg-[#eadde3]">
        <div className="relative h-[55vh] min-h-[360px] max-h-[650px] w-full md:h-[520px]">

          {slides.map((slide, index) => (
            <div
              key={slide.title}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                activeSlide === index
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 px-5 text-center">
                <h2 className="font-serif text-4xl font-semibold italic text-white drop-shadow-lg md:text-6xl">
                  {slide.title}
                </h2>

                <p className="mt-4 font-serif text-lg italic text-white drop-shadow md:text-2xl">
                  {slide.subtitle}
                </p>

                <a
                  href="/categories/antique-jewels"
                  className="mt-8 bg-[#35232d] px-10 py-4 font-serif text-lg tracking-wider text-white transition hover:bg-[#9e6682]"
                >
                  Shop Now
                </a>
              </div>
            </div>
          ))}

        </div>

        {/* Carousel controls */}
        <div className="flex items-center justify-center gap-7 border-b border-[#f0dce5] bg-white py-4">
          <button onClick={previousSlide} aria-label="Previous slide">
            ❮
          </button>

          {slides.map((slide, index) => (
            <button
              key={slide.title}
              onClick={() => setActiveSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-3 w-3 rounded-full ${
                activeSlide === index
                  ? "bg-[#9e6682]"
                  : "border border-[#9e6682] bg-white"
              }`}
            />
          ))}

          <button onClick={nextSlide} aria-label="Next slide">
            ❯
          </button>
        </div>
      </section>

      {/* Shop by category */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-serif text-3xl md:text-4xl">
            Shop By Category
          </h2>

          <a
            href="#categories"
            className="border-b border-[#9e6682] font-serif text-lg"
          >
            View all
          </a>
        </div>

        <div
          id="categories"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-5"
        >
          {categories.map((category) => (
            <a
              href={category.link}
              key={category.name}
              className="w-[72%] flex-none snap-start text-center sm:w-[42%] md:w-[30%] lg:w-[23%]"
            >
              <div className="overflow-hidden bg-[#f4e8ee]">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-64 w-full object-cover transition duration-500 hover:scale-105 md:h-80"
                />
              </div>

              <h3 className="mt-4 font-serif text-xl">
                {category.name}
              </h3>

              <p className="mt-1 text-sm text-[#9e6682]">
                Explore Collection →
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Contact section */}
      <section
        id="contact"
        className="bg-[#f5e8ee] px-6 py-14 text-center"
      >
        <p className="text-xs tracking-[0.3em] text-[#9e6682]">
          CONNECT WITH US
        </p>

        <h2 className="mt-4 font-serif text-3xl md:text-4xl">
          We'd Love To Hear From You
        </h2>

        <p className="mt-4 text-sm text-[#795d6c]">
          For orders, enquiries and beautiful conversations.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a
            href="tel:+910000000000"
            className="border border-[#bd8fa5] px-6 py-3"
          >
            ☎ Call Us
          </a>

          <a
            href="https://wa.me/910000000000"
            target="_blank"
            rel="noreferrer"
            className="bg-[#bd8fa5] px-6 py-3 text-white"
          >
            WhatsApp
          </a>

          <a
            href="https://instagram.com/"
            target="_blank"
            rel="noreferrer"
            className="border border-[#bd8fa5] px-6 py-3"
          >
            Instagram
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#fffafd] px-5 py-8 text-center">
        <h2 className="font-serif text-2xl tracking-[0.25em] text-[#9e6682]">
          YAVE JEWELS
        </h2>

        <button
          onClick={() => setLiked(!liked)}
          className="mt-5 text-2xl"
          aria-label="Like YAVE JEWELS"
        >
          {liked ? "♥" : "♡"}
        </button>

        <p className="mt-2 text-sm text-[#967786]">
          {liked ? "Thank you for your love!" : "Show us some love"}
        </p>

        <p className="mt-6 text-xs text-gray-400">
          © 2026 YAVE JEWELS. All Rights Reserved.
        </p>
      </footer>

    </main>
  );
}
