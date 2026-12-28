import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  HelpCircle,
  Mouse,
  MousePointer2,
  X,
} from 'lucide-react';

interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  stack: string;
  summary: string;
  highlights: string[];
  src: string;
  alt: string;
  zoomOut?: boolean;
  githubUrl?: string;
}

const PROJECTS_BG_IMAGE = '/assets/aistudio/Abstract_Thermal_Gradient_Landscape_f4bc7685.png';

const PROJECTS: ProjectItem[] = [
  {
    id: '01',
    title: 'AirBnb System',
    category: 'Desktop & Web Application',
    year: '2026',
    stack: 'Java · CSS · PowerShell',
    summary:
      'A Java and JavaFX desktop application styled with FXML and CSS for managing Airbnb-style listings, bookings, reviews, and user chat messages, with bcrypt security and optional MySQL admin controls.',
    highlights: [
      'Manages users, property listings, bookings, reviews, and chat via text-file storage',
      'Optional MySQL database integration powering admin sign-in and transaction tracking',
      'JavaFX FXML/CSS interface enhanced with FontAwesomeFX icons and Windows batch launchers',
    ],
    src: '/assets/aistudio/3D_AirB_User_Dashboard_Showcase_4805f7c3.png',
    alt: 'AirB User Dashboard showing My Bookings list, sidebar navigation for Home, Bookings, Reviews, Chat, Host, and Booking Summary metrics',
    zoomOut: true,
    githubUrl: 'https://github.com/NhlingoTheDon/AirBnbSystem',
  },
  {
    id: '02',
    title: 'Student Capture System',
    category: 'Windows Forms',
    year: '2026',
    stack: 'C#/.NET 8',
    summary:
      'A Windows Forms desktop app built with C# and .NET 8 that guides students step-by-step to capture their full name, 8-digit student number, and MAT621 and SDT621 marks, then calculates their average and grade.',
    highlights: [
      'Strict input validation for letters-only names and 8-digit student numbers',
      'Automatic average calculation and grading (Distinction, Merit, Pass, Fail)',
      'Appends each completed record as a structured line to StudentData.txt',
    ],
    src: '/assets/aistudio/Student_Capture_System_Showcase_dbb2450f.png',
    alt: 'Windows Forms Student Capture System desktop app displaying an emerald window with Enter your Name input and Submit button',
    zoomOut: true,
    githubUrl: 'https://github.com/NhlingoTheDon/StudentCaptureSystem',
  },
  {
    id: '03',
    title: 'HopeIT Management System',
    category: 'Windows Forms',
    year: '2026',
    stack: 'C#',
    summary:
      'A C# Windows Forms (.NET 8) desktop application backed by Microsoft SQL Server for managing customers, products, transactional orders, and business reports with Excel export.',
    highlights: [
      'Customer and product CRUD with search and parameterized SQL Server queries',
      'Transactional order creation and deletion that updates product stock automatically',
      'Customer Order, Sales Summary, and Low Stock reports exported to .xlsx via ClosedXML',
    ],
    src: '/assets/aistudio/Neon_Customer_Management_Showcase_06c402f1.png',
    alt: 'Windows Forms Hope IT Customer Management desktop app displaying customer fields, search bar, CRUD buttons, and data grid',
    zoomOut: true,
    githubUrl: 'https://github.com/NhlingoTheDon/HopeIT_GUI_Application',
  },
  {
    id: '04',
    title: 'Umoja Learner Management System',
    category: 'Windows Forms',
    year: '2026',
    stack: 'C# · .NET 10.0',
    summary:
      'A C# Windows Forms (.NET 10.0) desktop client for the Umoja Learning Management System featuring secure login authentication, central dashboard navigation, student registration, system reporting, and safe logout.',
    highlights: [
      'Login module with username/password validation and error handling',
      'Student Registration form with input validation and confirmation prompts',
      'Central Dashboard linking Reports data summaries and safe Logout flow',
    ],
    src: '/assets/aistudio/Umoja_Learning_Dashboard_on_Neon_Rings_0ec4c291.png',
    alt: 'Windows Forms Umoja Learning Management System Dashboard showing Student Registration, Course Enrolment, Marks Capture, Reports, and Logout controls',
    zoomOut: true,
    githubUrl: 'https://github.com/NhlingoTheDon/UmojaLearnerManagementSystem',
  },
  {
    id: '05',
    title: 'Mzansi Payroll System',
    category: 'Windows Forms',
    year: '2026',
    stack: 'C# · .NET 8.0',
    summary:
      'A Windows Forms contractor payroll calculator built with C# and .NET 8.0 that computes gross pay, PAYE, UIF, and dependent membership deductions to output net pay.',
    highlights: [
      'Calculates Gross Pay from contractor hours worked and rate rules',
      'Computes PAYE, UIF, and dependent-based Membership Fee deductions',
      'Instant net pay breakdown with one-click Reset and Exit controls',
    ],
    src: '/assets/aistudio/Floating_Mzansi_Tech_Contractor_Dashboard_37e1fb82.png',
    alt: 'Windows Forms Mzansi Tech Contractors payroll calculator showing hours worked, dependents, PAYE, UIF, membership fee, total deductions, and net pay',
    zoomOut: true,
    githubUrl: 'https://github.com/NhlingoTheDon/MzansiTechPayrollSystem',
  },
  {
    id: '06',
    title: 'Lottery Game',
    category: 'Windows Forms',
    year: '2026',
    stack: 'C#',
    summary:
      'A desktop Windows Forms lottery game built in C# where players pick a lucky number from 1 to 20 and test their odds against randomly generated draws.',
    highlights: [
      'Clean Windows Forms UI with custom neon visual backdrop',
      'Input validation for lucky numbers between 1 and 20',
      'Instant random draw generation and win/loss feedback',
    ],
    src: '/assets/aistudio/LotteryGame_Image_07ed30aa.png',
    alt: 'Windows Forms Simple Lottery desktop app displaying a neon casino backdrop and lucky number input (1-20)',
    githubUrl: 'https://github.com/NhlingoTheDon/LotteryGame',
  },
];

const TOTAL = PROJECTS.length;

function getSignedCircularDiff(index: number, progress: number, count: number): number {
  let diff = ((index - progress) % count + count) % count;
  if (diff > count / 2) {
    diff -= count;
  }
  return diff;
}

function getResponsiveSteps(stageWidth: number): { step1: number; step2: number; step3: number } {
  if (stageWidth < 640) {
    return {
      step1: stageWidth * 0.34,
      step2: stageWidth * 0.56,
      step3: stageWidth * 0.78,
    };
  }
  if (stageWidth < 1024) {
    return {
      step1: stageWidth * 0.255,
      step2: stageWidth * 0.445,
      step3: stageWidth * 0.62,
    };
  }
  return {
    step1: Math.min(stageWidth * 0.215, 290),
    step2: Math.min(stageWidth * 0.37, 495),
    step3: Math.min(stageWidth * 0.505, 675),
  };
}

function computeCardMetrics(diff: number, stageWidth: number) {
  const absD = Math.abs(diff);
  const sign = diff < 0 ? -1 : 1;
  const { step1, step2, step3 } = getResponsiveSteps(stageWidth);

  let translateX = 0;
  let scale = 1;
  let opacity = 1;

  if (absD <= 1) {
    translateX = sign * step1 * absD;
    scale = 1 - 0.24 * absD;
  } else if (absD <= 2) {
    const t = absD - 1;
    translateX = sign * (step1 + (step2 - step1) * t);
    scale = 0.76 - 0.19 * t;
  } else if (absD <= 3) {
    const t = absD - 2;
    translateX = sign * (step2 + (step3 - step2) * t);
    scale = 0.57 - 0.14 * t;
    opacity = Math.max(0, 1 - Math.max(0, t - 0.25) / 0.75);
  } else {
    translateX = sign * step3;
    scale = 0.43;
    opacity = 0;
  }

  const zIndex = Math.round(50 - absD * 10);
  const brightness = Math.max(0.7, 1 - absD * 0.1);

  return { translateX, scale, opacity, zIndex, brightness };
}

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number; progress: number; lock?: 'x' | 'y' } | null>(
    null
  );
  const hasAutoDismissedRef = useRef(false);
  const hasShownGuideRef = useRef(false);
  const modalOpenRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [stageWidth, setStageWidth] = useState(1200);
  const [isHoveringStage, setIsHoveringStage] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    modalOpenRef.current = Boolean(selectedProject);
    if (selectedProject) {
      setIsHoveringStage(false);
    }
  }, [selectedProject]);

  // Measure the bordered carousel frame so cards stay symmetrically framed at any viewport width
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateWidth = () => {
      if (stageEl.clientWidth > 0) {
        setStageWidth(stageEl.clientWidth);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(stageEl);

    return () => observer.disconnect();
  }, []);

  // Automatically display the quick guide once when the user first arrives at the Projects section
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting && !hasShownGuideRef.current) {
          hasShownGuideRef.current = true;
          setShowGuide(true);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

  // Close modal or quick guide with Escape
  useEffect(() => {
    if (!selectedProject && !showGuide) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (selectedProject) {
          setSelectedProject(null);
        } else if (showGuide) {
          setShowGuide(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, showGuide]);

  // Smooth 60fps lerp animation loop
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let isDisposed = false;

    const animate = () => {
      if (isDisposed) return;
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;

      if (prefersReducedMotion) {
        if (current !== target) {
          currentProgressRef.current = target;
          setProgress(target);
        }
      } else {
        const delta = target - current;
        if (Math.abs(delta) > 0.0005) {
          const next = current + delta * 0.14;
          currentProgressRef.current = next;
          setProgress(next);
        } else if (current !== target) {
          currentProgressRef.current = target;
          setProgress(target);
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Non-passive wheel listener scoped strictly to the bordered carousel frame
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const handleWheel = (event: WheelEvent) => {
      // Allow browser pinch-to-zoom and normal scrolling when modal is open
      if (event.ctrlKey || modalOpenRef.current) return;

      event.preventDefault();
      event.stopPropagation();

      const scaleFactor =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
      const dy = event.deltaY * scaleFactor;
      const dx = event.deltaX * scaleFactor;
      const dominantDelta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;

      // Scrolling down increases progress (slides cards left); scrolling up decreases it (slides right)
      targetProgressRef.current += dominantDelta * 0.003;

      if (!hasAutoDismissedRef.current && Math.abs(dominantDelta) > 4) {
        hasAutoDismissedRef.current = true;
        setShowGuide(false);
      }
    };

    stageEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => stageEl.removeEventListener('wheel', handleWheel);
  }, []);

  const focusProject = useCallback((targetIndex: number) => {
    const currentWrapped =
      ((targetProgressRef.current % TOTAL) + TOTAL) % TOTAL;
    let delta = targetIndex - currentWrapped;
    if (delta > TOTAL / 2) delta -= TOTAL;
    if (delta < -TOTAL / 2) delta += TOTAL;
    targetProgressRef.current += delta;
  }, []);

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      targetProgressRef.current = Math.round(targetProgressRef.current) + 1;
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      targetProgressRef.current = Math.round(targetProgressRef.current) - 1;
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      progress: targetProgressRef.current,
    };
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = event.touches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (!start.lock && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      start.lock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (start.lock === 'x') {
      const cardSpan = Math.max(220, stageWidth * 0.28);
      targetProgressRef.current = start.progress - dx / cardSpan;
      if (!hasAutoDismissedRef.current && Math.abs(dx) > 12) {
        hasAutoDismissedRef.current = true;
        setShowGuide(false);
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  const activeIndex = ((Math.round(progress) % TOTAL) + TOTAL) % TOTAL;
  const activeProject = PROJECTS[activeIndex];
  const progressFraction = (activeIndex + 1) / TOTAL;

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative z-10 w-full min-h-[100dvh] flex flex-col justify-between gap-6 bg-[#0a0a0c] pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-10 overflow-x-clip"
    >
      {/* Full-bleed abstract thermal gradient background */}
      <img
        src={PROJECTS_BG_IMAGE}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none z-0"
      />

      {/* Balanced edge scrims keeping the bright thermal artwork vivid in the middle while ensuring crisp text contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 sm:h-36 bg-gradient-to-b from-[#0a0a0c]/92 via-[#0a0a0c]/58 to-transparent z-0"
      />
      {/* Gentle bottom-right hue shift softening the bright cyan thermal corner and warm amber edge into Skills' deeper midnight blue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 sm:h-72 z-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 90% at 90% 95%, rgba(7, 28, 58, 0.62) 0%, rgba(5, 18, 38, 0.3) 52%, rgba(5, 18, 38, 0) 100%)',
        }}
      />
      {/* Seamless bottom edge ON TOP: fades to 100% opaque shared black→midnight-blue strip so y=100% matches Skills y=0% identically */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-56 sm:h-64 z-0"
        style={{
          background:
            'linear-gradient(to right, #030305 0%, #030305 60%, #050a14 73%, #061832 87%, #082144 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.24) 28%, rgba(0,0,0,0.68) 62%, rgba(0,0,0,0.95) 88%, black 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.24) 28%, rgba(0,0,0,0.68) 62%, rgba(0,0,0,0.95) 88%, black 100%)',
        }}
      />

      {/* Subtle top-left corner readability falloff behind the section heading */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 32% at 14% 8%, rgba(10,10,12,0.55) 0%, rgba(10,10,12,0) 75%)',
        }}
      />

      {/* Top header bar */}
      <div className="relative z-20 w-full px-6 sm:px-12 lg:px-16 xl:px-[76px] flex items-end justify-between gap-4">
        <div>
          <h2
            id="projects-heading"
            className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold uppercase leading-none tracking-[-0.03em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
          >
            Projects
          </h2>
          <div aria-hidden="true" className="mt-2.5 h-[3px] w-16 bg-[#f74b00]" />
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 text-[13px] sm:text-[14px] text-white">
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            aria-expanded={showGuide}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full border backdrop-blur-md text-[12.5px] font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f74b00] ${
              showGuide
                ? 'border-[#f74b00] bg-[#f74b00]/90 text-white'
                : 'border-white/25 bg-[#0a0a0c]/70 text-white/95 hover:bg-[#0a0a0c]/88 hover:border-white/50'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} />
            <span>Guide</span>
          </button>

          <span className="inline-flex items-center h-8 px-3 rounded-full border border-white/20 bg-[#0a0a0c]/70 backdrop-blur-md font-medium text-white tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Bordered hover-activated carousel frame */}
      <div className="relative z-20 w-full px-6 sm:px-12 lg:px-16 xl:px-[76px]">
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-label="Interactive project carousel. Hover inside this border and scroll down or up to slide projects left or right. Move outside to scroll the page normally."
          onPointerEnter={(event) => {
            if (event.pointerType !== 'touch') {
              setIsHoveringStage(true);
            }
          }}
          onPointerLeave={() => setIsHoveringStage(false)}
          onKeyDown={handleStageKeyDown}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className={`relative w-full max-w-[1380px] mx-auto h-[415px] sm:h-[435px] lg:h-[490px] xl:h-[520px] rounded-[22px] flex items-center justify-center overflow-hidden backdrop-blur-[2px] transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f74b00] ${
            isHoveringStage
              ? 'border border-solid border-[#f74b00] bg-[#0a0a0c]/58 shadow-[0_0_0_1px_rgba(247,75,0,0.35),0_0_52px_rgba(247,75,0,0.28),inset_0_0_38px_rgba(247,75,0,0.12)]'
              : 'border border-dashed border-white/55 bg-[#0a0a0c]/48 shadow-[0_18px_48px_rgba(0,0,0,0.28),inset_0_0_32px_rgba(0,0,0,0.32)]'
          }`}
        >
          {/* Minimal L-shaped corner brackets marking the interactive scroll zone */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-3.5 left-3.5 w-4 h-4 border-t-2 border-l-2 rounded-tl-[4px] transition-colors duration-300 ${
              isHoveringStage ? 'border-[#f74b00]' : 'border-white/75'
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-3.5 right-3.5 w-4 h-4 border-t-2 border-r-2 rounded-tr-[4px] transition-colors duration-300 ${
              isHoveringStage ? 'border-[#f74b00]' : 'border-white/75'
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-3.5 left-3.5 w-4 h-4 border-b-2 border-l-2 rounded-bl-[4px] transition-colors duration-300 ${
              isHoveringStage ? 'border-[#f74b00]' : 'border-white/75'
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-3.5 right-3.5 w-4 h-4 border-b-2 border-r-2 rounded-br-[4px] transition-colors duration-300 ${
              isHoveringStage ? 'border-[#f74b00]' : 'border-white/75'
            }`}
          />

          {/* Quiet live status bar along the top edge of the bordered zone */}
          <div className="pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 z-[55] flex items-center gap-2 whitespace-nowrap px-3 py-1 rounded-full bg-[#0a0a0c]/78 backdrop-blur-md border border-white/15 text-[11.5px] sm:text-[12.5px] tracking-[0.01em] transition-colors duration-200">
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                isHoveringStage
                  ? 'bg-[#f74b00] shadow-[0_0_10px_rgba(247,75,0,0.9)]'
                  : 'bg-white/60'
              }`}
            />
            <span className={isHoveringStage ? 'text-white font-medium' : 'text-white/90'}>
              {isHoveringStage
                ? 'Scroll active · Down slides left, up slides right'
                : 'Hover inside this border to activate scroll'}
            </span>
          </div>

          {/* 5-card layered depth-stack carousel */}
          {PROJECTS.map((project, index) => {
            const diff = getSignedCircularDiff(index, progress, TOTAL);
            const { translateX, scale, opacity, zIndex, brightness } = computeCardMetrics(
              diff,
              stageWidth
            );
            const isCenter = Math.abs(diff) < 0.25;
            const hasFailed = failedImages[project.id];

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  if (isCenter) {
                    setSelectedProject(project);
                  } else {
                    focusProject(index);
                  }
                }}
                aria-label={isCenter ? `Open details for ${project.title}` : `Focus ${project.title}`}
                style={{
                  transform: `translate3d(${translateX}px, 0, 0) scale(${scale})`,
                  zIndex,
                  opacity,
                  filter: `brightness(${brightness})`,
                }}
                className={`group absolute w-[205px] sm:w-[275px] lg:w-[330px] xl:w-[365px] aspect-square rounded-[14px] overflow-hidden will-change-transform cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f74b00] ${
                  isCenter
                    ? isHoveringStage
                      ? 'border-[#f74b00]/60 shadow-[0_28px_80px_rgba(0,0,0,0.62)]'
                      : 'border-white/25 shadow-[0_28px_80px_rgba(0,0,0,0.6)]'
                    : 'border-white/10 shadow-[0_14px_42px_rgba(0,0,0,0.4)]'
                }`}
              >
                {hasFailed ? (
                  <div className="w-full h-full bg-[#1a1a1f] flex flex-col items-center justify-center p-6 text-center">
                    <span className="text-[12px] text-[#f74b00] tabular-nums">{project.id}</span>
                    <span className="mt-2 text-[17px] font-semibold text-white">
                      {project.title}
                    </span>
                    <span className="mt-1 text-[13px] text-white/60">{project.category}</span>
                  </div>
                ) : project.zoomOut ? (
                  <div className="relative w-full h-full bg-[#0a0a0c] overflow-hidden select-none pointer-events-none">
                    <img
                      src={project.src}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover object-center blur-2xl scale-110 brightness-75 opacity-85"
                    />
                    <img
                      src={project.src}
                      alt={project.alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [project.id]: true,
                        }))
                      }
                      className="relative z-10 w-full h-full object-contain object-center scale-[1.14]"
                    />
                  </div>
                ) : (
                  <img
                    src={project.src}
                    alt={project.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [project.id]: true,
                      }))
                    }
                    className="w-full h-full object-cover object-center select-none pointer-events-none"
                  />
                )}
              </button>
            );
          })}

          {/* Subtle bottom-edge cue when guide is dismissed */}
          {!showGuide && (
            <p className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 z-[55] whitespace-nowrap px-3 py-1 rounded-full bg-[#0a0a0c]/75 backdrop-blur-md border border-white/15 text-[11px] sm:text-[12px] text-white/85">
              Move outside this border to scroll the page normally
            </p>
          )}

          {/* First-visit Quick Guide card */}
          {showGuide && (
            <div
              role="region"
              aria-label="Projects carousel quick guide"
              className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-[65] w-[calc(100%-1.5rem)] max-w-[760px] rounded-2xl bg-[#0e0f12]/92 backdrop-blur-md border border-white/15 shadow-[0_20px_54px_rgba(0,0,0,0.72)] p-3 sm:px-5 sm:py-4 animate-slide-up"
            >
              <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-5 flex-1">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 w-7 h-7 rounded-full bg-[#f74b00]/15 border border-[#f74b00]/35 text-[#f74b00] inline-flex items-center justify-center shrink-0">
                      <MousePointer2 className="w-3.5 h-3.5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-white leading-tight">
                        Hover inside border
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-white/60 leading-snug">
                        Activates the gallery; outside scrolls the page.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 w-7 h-7 rounded-full bg-white/10 border border-white/20 text-white inline-flex items-center justify-center shrink-0">
                      <Mouse className="w-3.5 h-3.5" strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-white leading-tight">
                        Scroll down or up
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-white/60 leading-snug">
                        Down slides left, up slides right (or swipe).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 w-7 h-7 rounded-full bg-white/10 border border-white/20 text-white inline-flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-white leading-tight">
                        Click center card
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-white/60 leading-snug">
                        Opens details, or click side cards to jump.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      hasAutoDismissedRef.current = true;
                      setShowGuide(false);
                    }}
                    className="h-7 px-3 rounded-full bg-[#f74b00] hover:bg-[#e04400] text-white text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Got it
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      hasAutoDismissedRef.current = true;
                      setShowGuide(false);
                    }}
                    aria-label="Dismiss guide"
                    className="w-7 h-7 rounded-full border border-white/15 text-white/65 hover:text-white hover:border-white/35 inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.85} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom metadata caption & progress */}
      <div className="relative z-20 w-full px-6 sm:px-12 lg:px-16 xl:px-[76px] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-[540px]">
          <button
            type="button"
            onClick={() => setSelectedProject(activeProject)}
            className="group inline-flex items-center gap-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f74b00] rounded-sm"
          >
            <span className="text-[19px] sm:text-[22px] font-semibold tracking-[-0.015em] text-white group-hover:text-[#f74b00] transition-colors duration-150 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              {activeProject.title}
            </span>
            <ArrowUpRight
              className="w-4 h-4 text-white/85 group-hover:text-[#f74b00] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-150 shrink-0"
              strokeWidth={2}
            />
          </button>
          <p className="mt-1 text-[13.5px] sm:text-[14px] text-white/90 font-normal drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
            <span>{activeProject.category}</span>
            <span aria-hidden="true" className="mx-2 text-white/50">
              ·
            </span>
            <span>{activeProject.stack}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto sm:min-w-[240px]">
          <div className="relative h-[2px] flex-1 bg-white/30 rounded-full overflow-hidden">
            <div
              style={{ transform: `scaleX(${progressFraction})` }}
              className="h-full w-full bg-[#f74b00] origin-left transition-transform duration-150"
            />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {PROJECTS.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                onClick={() => focusProject(idx)}
                aria-label={`Jump to ${project.title}`}
                className={`h-[6px] rounded-full transition-all duration-150 cursor-pointer ${
                  idx === activeIndex ? 'w-5 bg-[#f74b00]' : 'w-[6px] bg-white/50 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Project detail modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedProject(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in"
        >
          <div className="w-full max-w-[680px] rounded-2xl bg-[#0f1012] border border-white/15 overflow-hidden animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <div className="flex flex-col bg-[#0f1012]">
                <div className="relative aspect-square bg-[#18191d] overflow-hidden shrink-0">
                  {selectedProject.zoomOut ? (
                    <>
                      <img
                        src={selectedProject.src}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-center blur-2xl scale-110 brightness-75 opacity-85"
                      />
                      <img
                        src={selectedProject.src}
                        alt={selectedProject.alt}
                        referrerPolicy="no-referrer"
                        className="relative z-10 w-full h-full object-contain object-center scale-[1.14]"
                      />
                    </>
                  ) : (
                    <img
                      src={selectedProject.src}
                      alt={selectedProject.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  )}
                </div>

                {selectedProject.githubUrl && (
                  <div className="flex-1 p-6 sm:px-7 sm:pb-7 sm:pt-5 flex items-end">
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-[44px] rounded-full border border-white/20 bg-white/[0.06] hover:bg-[#f74b00] hover:border-[#f74b00] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f74b00]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-[17px] h-[17px] shrink-0"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
                      </svg>
                      <span>View on GitHub</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-[12.5px] text-white/65 tabular-nums">
                      <span>{selectedProject.category}</span>
                      <span aria-hidden="true" className="mx-1.5 text-white/30">
                        ·
                      </span>
                      <span>{selectedProject.year}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      aria-label="Close project details"
                      className="w-8 h-8 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white/45 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <h3
                    id="project-modal-title"
                    className="mt-2.5 text-[22px] font-semibold tracking-[-0.02em] text-white"
                  >
                    {selectedProject.title}
                  </h3>

                  <p className="mt-1.5 text-[12.5px] font-medium text-[#f74b00]">
                    {selectedProject.stack}
                  </p>

                  <p className="mt-4 text-[14px] leading-[1.6] text-white/80">
                    {selectedProject.summary}
                  </p>

                  <ul className="mt-4 space-y-2 text-[13px] text-white/75">
                    {selectedProject.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#f74b00] shrink-0"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="w-full h-[44px] rounded-full bg-white text-black text-[14px] font-semibold hover:bg-[#EAEAEA] transition-colors cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
