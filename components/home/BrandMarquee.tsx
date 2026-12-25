'use client';

import Image from 'next/image';

/** Keep in sync with CANONICAL_BRAND_LOGOS in public/js/pixel-swiper-boot.js */
const clientLogos = [
  { src: '/img/logos/mayur-dairy.webp', alt: 'Mayur Dairy' },
  { src: '/img/logos/snops.webp', alt: 'Snops' },
  { src: '/img/logos/sarathi.webp', alt: 'Sarathi Physiotherapy' },
  { src: '/img/logos/karyaup.webp', alt: 'Karyaup' },
  { src: '/img/logos/indai.webp', alt: 'Indai Labtech' },
  { src: '/img/logos/sunshine.webp', alt: 'Sunshine' },
  { src: '/img/logos/sse.webp', alt: 'SSE' },
  { src: '/img/logos/mitra.webp', alt: 'Mitra' },
  { src: '/img/logos/jainstar.webp', alt: 'Jainstar' },
  { src: '/img/logos/merasa.webp', alt: 'Merasa' },
];

export default function BrandMarquee() {
  const loop = [...clientLogos, ...clientLogos, ...clientLogos];

  return (
    <section className="py-7 bg-[#1B1B1B] border-y border-white/10 overflow-hidden relative">
      <div className="max-w-[1340px] mx-auto px-6 sm:px-10 flex items-center justify-between gap-10">
        <div className="shrink-0 font-roboto text-[clamp(0.9rem,1.6vw,1.6vw)] font-semibold uppercase tracking-widest text-[#C6C6C6] border-r border-white/10 pr-8">
          OUR CLIENTS
        </div>

        <div className="flex overflow-hidden w-full">
          <div className="animate-marquee flex items-center gap-16 py-1">
            {loop.map((logo, index) => (
              <div key={`${logo.alt}-${index}`} className="shrink-0 opacity-70 hover:opacity-100 transition-opacity">
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={130}
                  height={45}
                  className="max-h-11 w-auto object-contain brightness-90 hover:brightness-100 transition-all"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
