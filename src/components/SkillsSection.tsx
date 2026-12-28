import { useEffect, useMemo, useRef, useState } from 'react';
import { TECH_STACK_ITEMS } from './TechStackIcons';
import { CardBody, CardContainer, CardItem } from './ThreeDCard';
import { DraggableSticker } from './DraggableSticker';
import { TextLoop } from './TextLoop';

const SKILLS_BG_IMAGE = '/assets/aistudio/Neon_Swoosh_Across_the_Dark_d12ae8e5.png';
const SOFT_SKILLS_BG_IMAGE = '/assets/aistudio/Neon_Heatmap_Capsule_Flow_dc6369b6.png';
const STATUE_STICKER_SRC = '/assets/aistudio/statue_laptop_sticker_trimmed.png';

interface ToolSkill {
  iconId: string;
  label: string;
  percent: number;
  category: string;
}

interface BarSkill {
  label: string;
  percent: number;
  tools: string;
}

const TOOL_SKILLS: ToolSkill[] = [
  // Languages & Frontend
  { iconId: 'react', label: 'React', percent: 40, category: 'Frontend' },
  { iconId: 'typescript', label: 'TypeScript', percent: 45, category: 'Language' },
  { iconId: 'javascript', label: 'JavaScript', percent: 52, category: 'Language' },
  { iconId: 'html5', label: 'HTML5', percent: 95, category: 'Frontend' },
  { iconId: 'css3', label: 'CSS3', percent: 90, category: 'Frontend' },
  { iconId: 'flutter', label: 'Flutter', percent: 64, category: 'Mobile' },
  // Backend, Languages & Databases
  { iconId: 'python', label: 'Python', percent: 60, category: 'Language & Data' },
  { iconId: 'csharp', label: 'C#', percent: 28, category: 'Backend' },
  { iconId: 'java', label: 'Java', percent: 52, category: 'Language' },
  { iconId: 'dotnet', label: '.NET', percent: 56, category: 'Backend' },
  { iconId: 'postgresql', label: 'PostgreSQL', percent: 65, category: 'Database' },
  { iconId: 'supabase', label: 'Supabase', percent: 67, category: 'Backend & DB' },
  // Cloud, DevOps & Data
  { iconId: 'azure', label: 'Azure', percent: 75, category: 'Cloud' },
  { iconId: 'docker', label: 'Docker', percent: 50, category: 'DevOps' },
  { iconId: 'github-actions', label: 'GitHub Actions', percent: 68, category: 'CI/CD' },
  { iconId: 'git', label: 'Git', percent: 80, category: 'Version Control' },
  { iconId: 'databricks', label: 'Databricks', percent: 25, category: 'Data' },
  { iconId: 'selenium', label: 'Selenium', percent: 50, category: 'Testing' },
];

const SOFT_SKILLS: BarSkill[] = [
  {
    label: 'Team Collaboration',
    percent: 94,
    tools: 'Working closely with peers, pair programming, and constructive code reviews',
  },
  {
    label: 'Communication',
    percent: 90,
    tools: 'Clear technical writing, documentation, and presenting ideas effectively',
  },
  {
    label: 'Problem Solving',
    percent: 88,
    tools: 'Breaking down complex challenges into structured, testable solutions',
  },
  {
    label: 'Time & Task Management',
    percent: 84,
    tools: 'Agile workflows, sprint planning, and reliable delivery across projects',
  },
];

const RING_SIZE = 120;
const RING_STROKE = 8.5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2 - 2; // 53.75 -> crisp glow clearance inside viewBox
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const softSkillsRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [softSkillsInView, setSoftSkillsInView] = useState(false);

  const iconMap = useMemo(() => {
    const map = new Map<string, (typeof TECH_STACK_ITEMS)[number]>();
    for (const item of TECH_STACK_ITEMS) {
      map.set(item.id, item);
    }
    return map;
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setInView(true);
      setSoftSkillsInView(true);
      return;
    }

    const toolsObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          toolsObserver.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    toolsObserver.observe(section);

    let softObserver: IntersectionObserver | null = null;
    if (softSkillsRef.current) {
      softObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            setSoftSkillsInView(true);
            softObserver?.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      softObserver.observe(softSkillsRef.current);
    }

    return () => {
      toolsObserver.disconnect();
      softObserver?.disconnect();
    };
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative z-10 w-full flex flex-col overflow-hidden bg-black"
    >
      {/* Top band: Tech Tools */}
      <div className="relative w-full overflow-hidden bg-black px-6 sm:px-12 lg:px-16 xl:px-[76px] pt-24 sm:pt-28 lg:pt-32 pb-20 sm:pb-24 lg:pb-28">
        {/* Full-bleed neon swoosh dark background */}
        <img
          src={SKILLS_BG_IMAGE}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none z-0"
        />

        {/* Subtle atmospheric scrim preserving the neon swoosh while keeping text and rings razor-sharp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/28 z-0"
        />
        {/* Gentle deep-blue atmospheric bloom sitting underneath the seam strip down into the Skills neon glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 sm:h-72 z-0"
          style={{
            background:
              'radial-gradient(ellipse 46% 90% at 90% 5%, rgba(8, 32, 66, 0.42) 0%, rgba(6, 22, 46, 0.18) 54%, rgba(6, 22, 46, 0) 100%)',
          }}
        />
        {/* Seamless top edge ON TOP: exact mirror of Projects' bottom strip so y=0 RGB matches y=100% of Projects identically across the entire width */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-48 sm:h-56 z-0"
          style={{
            background:
              'linear-gradient(to right, #030305 0%, #030305 60%, #050a14 73%, #061832 87%, #082144 100%)',
            maskImage:
              'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.92) 14%, rgba(0,0,0,0.58) 44%, rgba(0,0,0,0.2) 74%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.92) 14%, rgba(0,0,0,0.58) 44%, rgba(0,0,0,0.2) 74%, transparent 100%)',
          }}
        />
        {/* Soft warm-indigo atmospheric undertone echoing the swoosh before the color bridge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-52 sm:h-60 z-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 85% at 44% 100%, rgba(215, 78, 12, 0.16) 0%, rgba(12, 62, 92, 0.14) 55%, rgba(0, 0, 0, 0) 100%)',
          }}
        />
        {/* Seamless color-matched bottom bridge: exact mirror of Soft Skills top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 sm:h-52 z-0"
          style={{
            background:
              'linear-gradient(to right, #012b3d 0%, #014056 26%, #073355 50%, #11214d 72%, #0a1433 88%, #070d21 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 26%, rgba(0,0,0,0.6) 56%, rgba(0,0,0,0.92) 84%, black 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 26%, rgba(0,0,0,0.6) 56%, rgba(0,0,0,0.92) 84%, black 100%)',
          }}
        />

        <div className="relative z-10 w-full max-w-[1320px] mx-auto">
          <h2
            id="skills-heading"
            className="text-[clamp(2rem,3.4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#fffdfd]"
          >
            Tech Tools
          </h2>
          <div aria-hidden="true" className="mt-3 h-[3px] w-14 bg-[#f74b00]" />

          <div className="mt-10 sm:mt-12 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-5 gap-y-7 sm:gap-x-6 sm:gap-y-8">
            {TOOL_SKILLS.map((tool, index) => {
              const iconItem = iconMap.get(tool.iconId);
              const animatedPercent = inView ? tool.percent : 0;
              const isFull = animatedPercent >= 100;
              const dashOffset = RING_CIRCUMFERENCE * (1 - animatedPercent / 100);
              const effectiveStrokeCap = tool.percent >= 100 ? 'butt' : 'round';
              const capGapAdjust =
                tool.percent > 85 && tool.percent < 100
                  ? RING_CIRCUMFERENCE * (1 - Math.max(0, animatedPercent - 1.5) / 100)
                  : dashOffset;

              return (
                <div
                  key={tool.iconId}
                  className="group flex flex-col items-center text-center"
                  aria-label={`${tool.label} (${tool.category}): ${tool.percent}% proficiency`}
                >
                  <div className="relative w-[76px] h-[76px] sm:w-[88px] sm:h-[88px] xl:w-[96px] xl:h-[96px] flex items-center justify-center">
                    {/* Circular SVG progress ring */}
                    <svg
                      viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                      className="absolute inset-0 w-full h-full -rotate-90"
                      aria-hidden="true"
                    >
                      {/* Dark track ring showing remaining capacity */}
                      <circle
                        cx={RING_SIZE / 2}
                        cy={RING_SIZE / 2}
                        r={RING_RADIUS}
                        fill="rgba(10, 10, 12, 0.86)"
                        stroke="rgba(255, 255, 255, 0.14)"
                        strokeWidth={RING_STROKE}
                      />
                      {/* Progress arc in exact hero #f74b00 orange */}
                      <circle
                        cx={RING_SIZE / 2}
                        cy={RING_SIZE / 2}
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#f74b00"
                        strokeWidth={RING_STROKE}
                        strokeLinecap={effectiveStrokeCap}
                        strokeDasharray={isFull ? undefined : RING_CIRCUMFERENCE}
                        strokeDashoffset={isFull ? 0 : capGapAdjust}
                        style={{
                          transitionProperty: 'stroke-dashoffset, filter',
                          transitionDuration: '950ms',
                          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                          transitionDelay: `${Math.min(index * 45, 500)}ms`,
                          filter: inView
                            ? 'drop-shadow(0 0 8px rgba(247, 75, 0, 0.55))'
                            : 'none',
                        }}
                      />
                    </svg>

                    {/* Centered tool icon inside dark circular well */}
                    <div className="relative z-10 w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] xl:w-[38px] xl:h-[38px] text-[#fffdfd] transition-transform duration-200 group-hover:scale-110 group-hover:text-[#f74b00]">
                      {iconItem?.render()}
                    </div>
                  </div>

                  <span className="mt-3 text-[13.5px] sm:text-[14px] font-medium text-[#fffdfd] leading-tight">
                    {tool.label}
                  </span>
                  <span className="mt-0.5 text-[11.5px] text-white/55 leading-tight">
                    {tool.category}
                  </span>
                  <span className="mt-0.5 text-[12px] font-medium text-[#f74b00] tabular-nums">
                    {tool.percent}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom band: Soft Skills with full-bleed Neon Heatmap Capsule Flow background */}
      <div
        ref={softSkillsRef}
        className="relative w-full bg-black px-6 sm:px-12 lg:px-16 xl:px-[76px] pt-28 sm:pt-36 lg:pt-40 pb-28 sm:pb-36 lg:pb-40"
      >
        {/* Background & color bridges wrapped so the fixed statue sticker can sit cleanly across the seam */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          {/* Full-bleed neon heatmap capsule background */}
          <img
            src={SOFT_SKILLS_BG_IMAGE}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none z-0 opacity-100"
          />

        {/* Light balanced veil & soft edge vignette letting the vivid heatmap shine evenly across the band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/18 z-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 90% 80% at 50% 50%, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.18) 72%, rgba(0, 0, 0, 0.44) 100%)',
          }}
        />

        {/* Seamless top color-matched bridge: exact mirror of Tech Tools bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 sm:h-52 z-0"
          style={{
            background:
              'linear-gradient(to right, #012b3d 0%, #014056 26%, #073355 50%, #11214d 72%, #0a1433 88%, #070d21 100%)',
            maskImage:
              'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.92) 16%, rgba(0,0,0,0.6) 44%, rgba(0,0,0,0.22) 74%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.92) 16%, rgba(0,0,0,0.6) 44%, rgba(0,0,0,0.22) 74%, transparent 100%)',
          }}
        />
        {/* Subtle warm-amber bleed echoing Tech Tools' lower swoosh into the capsules */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 z-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 85% at 44% 0%, rgba(215, 78, 12, 0.14) 0%, rgba(12, 62, 92, 0.1) 55%, rgba(0, 0, 0, 0) 100%)',
          }}
        />

        {/* Seamless bottom color-matched bridge: exact mirror of Certifications top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 sm:h-52 z-0"
          style={{
            background:
              'linear-gradient(to right, #061e29 0%, #07202d 28%, #0c1f33 52%, #181a28 74%, #2e2022 89%, #3d2822 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 26%, rgba(0,0,0,0.6) 56%, rgba(0,0,0,0.92) 84%, black 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 26%, rgba(0,0,0,0.6) 56%, rgba(0,0,0,0.92) 84%, black 100%)',
          }}
        />
        {/* Subtle warm crimson-amber glow linking the orange heatmap tail into Certifications */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 z-0"
          style={{
            background:
              'radial-gradient(ellipse 46% 85% at 86% 100%, rgba(225, 76, 18, 0.18) 0%, rgba(160, 46, 14, 0.06) 52%, rgba(0, 0, 0, 0) 100%)',
          }}
        />
        </div>

        {/* Looping ribbon text animation sitting right behind the statue sticker above Soft Skills */}
        <div className="pointer-events-auto absolute inset-x-0 top-[36px] sm:top-[45px] lg:top-[47px] -translate-y-1/2 z-[15] h-[52px] sm:h-[76px] lg:h-[96px] xl:h-[112px] flex items-center overflow-hidden">
          <TextLoop
            text="HAVE ✦ FUN"
            shape="line"
            speed={90}
            direction="forward"
            separator="✦"
            curviness={90}
            tilt={0}
            fontSize={46}
            fontWeight={800}
            letterSpacing={1}
            uppercase
            ribbon
            ribbonColor="#000000"
            ribbonWidth={86}
            edgeFade={0}
            cross={false}
            crossAngle={16}
            draggable={false}
            scrollBoost={0}
            outline
            pauseOnHover
            outlineWidth={0.5}
            color="#ffffff"
            crossColor="#da6806"
            className="w-full shrink-0"
          />
        </div>

        {/* Fixed statue laptop sticker flush against the left border above Soft Skills (hover peel only) */}
        <div className="pointer-events-none absolute left-0 -translate-x-[15%] -top-[28px] sm:-top-[38px] lg:-top-[48px] z-20">
          <DraggableSticker
            sectionRef={softSkillsRef}
            src={STATUE_STICKER_SRC}
            alt="Classical statue typing on a laptop sticker"
            ariaLabel="Decorative statue typing on a laptop sticker with hover peel effect"
            imgWidth={497}
            imgHeight={640}
            restRotation={0}
            draggable={false}
            className="w-[100px] sm:w-[130px] lg:w-[148px]"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1320px] mx-auto">
          <div className="mb-12 sm:mb-16">
            <h3 className="text-[clamp(2rem,3.4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#fffdfd] drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)]">
              Soft Skills
            </h3>
            <div aria-hidden="true" className="mt-3.5 h-[3px] w-14 bg-[#f74b00] shadow-[0_0_12px_rgba(247,75,0,0.6)]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-9">
            {SOFT_SKILLS.map((skill, index) => (
              <CardContainer key={skill.label}>
                <CardBody className="rounded-[16px] bg-[#070a0f]/90 border border-white/18 p-7 sm:p-9 lg:p-10 shadow-[0_18px_48px_rgba(0,0,0,0.5)] transition-[border-color,background-color,box-shadow] duration-250 hover:border-[#f74b00]/45 hover:bg-[#070a0f]/95 hover:shadow-[0_24px_60px_rgba(0,0,0,0.62),0_0_28px_rgba(247,75,0,0.16)]">
                  <CardItem translateZ={48} className="flex items-baseline justify-between gap-4">
                    <span className="text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] text-[#fffdfd]">
                      {skill.label}
                    </span>
                    <span className="text-[18px] sm:text-[20px] font-semibold text-[#ff935c] tabular-nums shrink-0">
                      {skill.percent}%
                    </span>
                  </CardItem>

                  {/* Sleek, well-proportioned progress bar floating cleanly inside the 3D card */}
                  <CardItem
                    translateZ={32}
                    role="progressbar"
                    aria-label={skill.label}
                    aria-valuenow={skill.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="mt-5 h-[10px] sm:h-[12px] w-full rounded-full bg-white/12 overflow-hidden"
                  >
                    <div
                      style={{
                        width: softSkillsInView ? `${skill.percent}%` : '0%',
                        transitionDuration: '1000ms',
                        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                        transitionDelay: `${index * 95}ms`,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-[#f74b00] via-[#ff6e24] to-[#ffa066] shadow-[0_0_14px_rgba(247,75,0,0.55)] transition-[width]"
                    />
                  </CardItem>

                  <CardItem
                    as="p"
                    translateZ={22}
                    className="mt-4 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#f3f6fa]/88 font-normal"
                  >
                    {skill.tools}
                  </CardItem>
                </CardBody>
              </CardContainer>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
