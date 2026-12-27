import { useCallback, useRef } from 'react';
import { BitmapWaveCanvas } from './BitmapWaveCanvas';
import { DraggableSticker } from './DraggableSticker';

const ABOUT_BG_IMAGE = '/assets/aistudio/neon-profile-in-purple-light-ascii_1224930c.png';
const LIGHTNING_STICKER_SRC = '/assets/aistudio/orange_lightning_sticker_trimmed.png';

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
      <div className="pointer-events-none relative z-20 w-full max-w-[1320px] mx-auto flex flex-col lg:flex-row items-start lg:justify-start gap-8 lg:gap-14 xl:gap-16">
        <div className="pointer-events-auto w-full lg:w-auto flex justify-start lg:-mt-2 lg:-ml-10 xl:-ml-12 shrink-0">
          <DraggableSticker sectionRef={sectionRef} />
        </div>

        <div className="pointer-events-auto w-full max-w-[680px]">
          <h2
            id="about-heading"
            className="text-[clamp(2.8rem,6.5vw,5.4rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em] text-[#f74b00]"
          >
            Hello, I&apos;m
            <br />
            Nhlanhla
            <br />
            Shabangu
          </h2>

          <p className="mt-7 sm:mt-8 max-w-[540px] rounded-2xl bg-[#1f1f22]/82 backdrop-blur-md border border-white/15 px-6 py-5 shadow-[0_8px_32px_rgba(0,0,0,0.28)] text-[15px] sm:text-[16px] leading-[1.6] text-white/95 font-medium">
            I&apos;m a junior software engineer who learns by building. From a
            tender anomaly detector for South African procurement to full-stack
            web apps, I use C#, .NET, Azure and Docker to turn complex problems
            into software people can actually use.
          </p>
        </div>
      </div>

      {/* Bottom-left education block */}
      <div id="education" className="relative z-10 w-full max-w-[780px] scroll-mt-12">
        <h3 className="text-[clamp(2.4rem,5.4vw,4.35rem)] font-extrabold uppercase leading-[0.93] tracking-[-0.035em] text-white">
          My
          <br />
          Education
        </h3>

        <div
          aria-hidden="true"
          className="mt-4 h-[3px] w-24 bg-[#f74b00]"
        />

        <p className="mt-5 sm:mt-6 max-w-[620px] rounded-2xl bg-[#1f1f22]/82 backdrop-blur-md border border-white/15 px-6 py-5 shadow-[0_8px_32px_rgba(0,0,0,0.28)] text-[15px] sm:text-[16px] leading-[1.6] text-white/95 font-medium">
          My academic journey and hands-on engineering projects have built a
          strong foundation in algorithms, software architecture, and
          user-centered development — continuously learning and refining my
          craft.
        </p>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {educationItems.map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-[#1f1f22]/82 backdrop-blur-md border border-white/15 px-5 py-4 shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
            >
              <p className="text-[15px] sm:text-[15.5px] font-semibold text-white leading-snug">
                {item.title}
              </p>
              <p className="mt-1 text-[13.5px] sm:text-[14px] text-white/75 font-normal tabular-nums">
                {item.period}
              </p>
            </div>
          ))}
        </div>
      </div>
      {/* Glossy orange lightning bolt sticker resting on the right of My Education, strictly behind content elements */}
      <div className="pointer-events-none absolute right-5 sm:right-10 top-[56%] sm:top-[58%] lg:top-auto lg:bottom-36 lg:right-14 xl:right-[125px] z-[5]">
        <DraggableSticker
          sectionRef={sectionRef}
          src={LIGHTNING_STICKER_SRC}
          alt="Glossy orange lightning bolt sticker"
          ariaLabel="Flexible flickable orange lightning bolt sticker — peel, drag, and flick behind elements inside the About section"
          imgWidth={575}
          imgHeight={640}
          restRotation={0}
          behindContent
          className="w-[155px] sm:w-[200px] lg:w-[245px] xl:w-[285px]"
        />
      </div>
    </section>
  );
}
