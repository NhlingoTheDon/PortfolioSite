import { useCallback, useRef } from 'react';
import { BitmapWaveCanvas } from './BitmapWaveCanvas';
import { DraggableSticker } from './DraggableSticker';

const ABOUT_BG_IMAGE = '/assets/aistudio/neon-profile-in-purple-light-ascii_1224930c.png';
const LIGHTNING_STICKER_SRC = '/assets/aistudio/orange_lightning_sticker_trimmed.png';
const AZURE_STICKER_SRC = '/assets/aistudio/azure_a_sticker_trimmed.png';

const educationItems = [
  {
    title: 'Matric',
    period: '2018',
  },
  {
    title: 'Programming Foundation',
    period: '2024 - 2025',
  },
  {
    title: 'OC: Software Engineering',
    period: '2025 - 2026',
  },
];

export function AboutEducationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  const handleCursorShift = useCallback((shiftX: number, shiftY: number) => {
    if (bgImgRef.current) {
      bgImgRef.current.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scale(1.045)`;
    }
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative z-10 w-full min-h-[100dvh] overflow-hidden bg-[#0a0a0c] px-6 sm:px-12 lg:px-16 xl:px-[76px] pt-36 sm:pt-44 lg:pt-48 pb-24 sm:pb-28 lg:pb-32 flex flex-col justify-between gap-16 lg:gap-20"
    >
      {/* ASCII portrait background image with subtle hover parallax motion */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#0a0a0c]"
      >
        <img
          ref={bgImgRef}
          src={ABOUT_BG_IMAGE}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center will-change-transform scale-[1.045] opacity-50"
        />

        {/* 50% dark overlay reducing visual brightness and opacity of the background image */}
        <div className="absolute inset-0 bg-black/50" />

        {/* Soft top edge fade so the divider melts seamlessly into the ASCII section */}
        <div className="absolute inset-x-0 top-0 h-44 sm:h-52 bg-gradient-to-b from-[#060608] via-black/60 to-transparent" />

        {/* Soft bottom edge fade melting smoothly through the streak divider into Projects */}
        <div className="absolute inset-x-0 bottom-0 h-32 sm:h-40 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/55 to-transparent" />

        {/* Animated halftone / bitmap wave layer responding smoothly to hover */}
        <BitmapWaveCanvas
          containerRef={sectionRef}
          onCursorShift={handleCursorShift}
        />
      </div>

      {/* Top intro block: peelable draggable portrait sticker on the left of the heading */}
      <div className="pointer-events-none relative z-20 w-full max-w-[1460px] mx-auto flex flex-col lg:flex-row items-start lg:justify-start lg:pl-[14%] gap-9 lg:gap-10 xl:gap-12">
        <div className="pointer-events-auto w-full lg:w-auto flex justify-start lg:-mt-2 lg:-ml-10 xl:-ml-12 shrink-0">
          <DraggableSticker
            sectionRef={sectionRef}
            className="w-[302px] sm:w-[360px] lg:w-[418px] xl:w-[461px]"
          />
        </div>

        <div className="pointer-events-auto w-full lg:flex-1 lg:min-w-0 max-w-[816px]">
          <h2
            id="about-heading"
            className="text-[clamp(3.36rem,7.8vw,6.48rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em] text-[#f74b00]"
          >
            Hello, I&apos;m
            <br />
            Nhlanhla
            <br />
            Shabangu
          </h2>

          <p className="mt-8 sm:mt-10 max-w-[648px] rounded-[19px] bg-[#1f1f22]/92 border border-white/15 px-[29px] py-6 shadow-[0_8px_32px_rgba(0,0,0,0.28)] text-[18px] sm:text-[19.2px] leading-[1.6] text-white/95 font-medium">
            I&apos;m a junior software engineer who learns by building. From a
            tender anomaly detector for South African procurement to full-stack
            web apps, I use C#, .NET, Azure and Docker to turn complex problems
            into software people can actually use.
          </p>
        </div>
      </div>

      {/* Bottom-left education block */}
      <div id="education" className="relative z-10 w-full max-w-[897px] lg:ml-[10%] scroll-mt-12">
        <h3 className="text-[clamp(2.76rem,6.21vw,5rem)] font-extrabold uppercase leading-[0.93] tracking-[-0.035em] text-white">
          My
          <br />
          Education
        </h3>

        <div
          aria-hidden="true"
          className="mt-[18px] h-[3.5px] w-28 bg-[#f74b00]"
        />

        <p className="mt-6 sm:mt-7 max-w-[713px] rounded-[18px] bg-[#1f1f22]/92 border border-white/15 px-[28px] py-[23px] shadow-[0_8px_32px_rgba(0,0,0,0.28)] text-[17.25px] sm:text-[18.4px] leading-[1.6] text-white/95 font-medium">
          My academic journey and hands-on engineering projects have built a
          strong foundation in algorithms, software architecture, and
          user-centered development — continuously learning and refining my
          craft.
        </p>

        <div className="mt-9 sm:mt-[46px] grid grid-cols-1 sm:grid-cols-3 gap-[18px]">
          {educationItems.map((item) => (
            <div
              key={item.title}
              className="rounded-[14px] bg-[#1f1f22]/92 border border-white/15 px-[23px] py-[18px] shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
            >
              <p className="text-[17.25px] sm:text-[17.8px] font-semibold text-white leading-snug">
                {item.title}
              </p>
              <p className="mt-1 text-[15.5px] sm:text-[16.1px] text-white/75 font-normal tabular-nums">
                {item.period}
              </p>
            </div>
          ))}
        </div>
      </div>
      {/* Glossy orange lightning bolt sticker resting on the right of My Education, strictly behind content elements and slightly overlaying the Azure A sticker */}
      <div className="pointer-events-none absolute right-[calc(1.25rem+10%)] sm:right-[calc(2rem+10%)] top-[52%] sm:top-[50%] lg:top-auto lg:bottom-[302px] xl:bottom-[272px] lg:right-[calc(1.75rem+10%)] xl:right-[calc(2.25rem+10%)] z-[6]">
        <DraggableSticker
          sectionRef={sectionRef}
          src={LIGHTNING_STICKER_SRC}
          alt="Glossy orange lightning bolt sticker"
          ariaLabel="Flexible flickable orange lightning bolt sticker — peel, drag, and flick behind elements inside the About section"
          imgWidth={575}
          imgHeight={640}
          restRotation={0}
          behindContent
          behindZClass="z-[6]"
          priority={6}
          className="w-[155px] sm:w-[200px] lg:w-[245px] xl:w-[285px]"
        />
      </div>

      {/* Glossy 3D Azure A sticker tucked slightly beneath the upper-left of the lightning bolt, sharing the exact same peel/flick animation */}
      <div className="pointer-events-none absolute right-[calc(105px+10%)] sm:right-[calc(145px+10%)] top-[46%] sm:top-[44%] lg:top-auto lg:bottom-[412px] xl:bottom-[408px] lg:right-[calc(135px+10%)] xl:right-[calc(160px+10%)] z-[4]">
        <DraggableSticker
          sectionRef={sectionRef}
          src={AZURE_STICKER_SRC}
          alt="Glossy 3D blue Azure A sticker"
          ariaLabel="Flexible flickable Azure A sticker — peel, drag, and flick behind elements inside the About section"
          imgWidth={640}
          imgHeight={443}
          restRotation={0}
          behindContent
          behindZClass="z-[4]"
          priority={4}
          className="w-[135px] sm:w-[170px] lg:w-[205px] xl:w-[235px]"
        />
      </div>
    </section>
  );
}
