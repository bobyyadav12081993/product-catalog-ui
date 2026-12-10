import { Icon } from './Icon'

export function Hero() {
  return (
    <section className="mx-auto grid max-w-[1320px] gap-8 px-5 pb-12 pt-9 sm:px-8 sm:pt-12 lg:grid-cols-[1.03fr_.97fr] lg:gap-14 lg:px-12 lg:pb-[72px] lg:pt-[58px]">
      <div className="flex flex-col justify-center">
        <span className="mb-5 flex w-fit items-center gap-2 rounded-full border border-[#e7e5de] bg-white/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.13em] text-[#73766d]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#718c6d]" />
          Made for everyday living
        </span>
        <h1 className="max-w-[600px] text-[42px] font-medium leading-[1.04] tracking-[-.065em] text-[#2e352e] sm:text-[55px] lg:text-[64px]">
          Good things, <span className="font-serif italic text-[#70836e]">chosen</span> well.
        </h1>
        <p className="mt-5 max-w-[420px] text-[14px] leading-6 text-[#777870] sm:text-[15px]">
          Thoughtful objects for slower mornings, better workdays, and all the little moments in between.
        </p>
        <a href="#catalog" className="mt-7 flex w-fit items-center gap-2 border-b border-[#758675] pb-1.5 text-[13px] font-semibold text-[#34483c] transition hover:gap-3">
          Explore the collection <Icon name="arrow" size={16} />
        </a>
      </div>
      <div className="hero-art relative min-h-[245px] overflow-hidden rounded-[22px] bg-[#e8e8df] sm:min-h-[300px] lg:min-h-[320px]">
        <div className="hero-glow absolute -right-5 -top-20 h-72 w-72 rounded-full bg-[#f7f2e7]/70 blur-2xl" />
        <div className="hero-shelf absolute inset-x-0 bottom-0 h-[34%] bg-[#d2d0c4]" />
        <div className="hero-object hero-vase absolute bottom-[27%] left-[18%] h-[48%] w-[16%] rounded-[42%_42%_18%_18%] bg-[#8d9986] shadow-xl">
          <span className="absolute -top-7 left-1/2 h-12 w-2 -translate-x-1/2 rounded-t-full bg-[#778472]" />
        </div>
        <div className="hero-object hero-book absolute bottom-[27%] left-[37%] h-[13%] w-[24%] -rotate-2 rounded-sm bg-[#e8dccb] shadow-md" />
        <div className="hero-object absolute bottom-[39%] left-[38%] h-[12%] w-[23%] rotate-2 rounded-sm bg-[#b67f5c] shadow-md" />
        <div className="hero-object absolute bottom-[27%] right-[18%] h-[34%] w-[18%] rounded-[44%_44%_12%_12%] bg-[#d2a67f] shadow-lg">
          <span className="absolute -top-2 left-1/2 h-3 w-5 -translate-x-1/2 rounded-t-sm bg-[#b88762]" />
        </div>
        <span className="absolute bottom-5 left-5 text-[10px] font-semibold uppercase tracking-[.15em] text-[#66695f]">Objects with intention · 2025</span>
        <span className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f6ef]/70 text-[#4c5a4c] backdrop-blur-sm"><Icon name="sparkle" size={21} /></span>
      </div>
    </section>
  )
}
