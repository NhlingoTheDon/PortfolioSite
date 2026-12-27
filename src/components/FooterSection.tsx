import { useCallback, useEffect, useRef, useState } from 'react';
import { Mail, MapPin } from 'lucide-react';

interface FooterLink {
  label: string;
  sectionId: string;
}

const FOOTER_LINKS: FooterLink[] = [
  { label: 'Home', sectionId: 'top' },
  { label: 'About', sectionId: 'about' },
  { label: 'Education', sectionId: 'education' },
  { label: 'Projects', sectionId: 'projects' },
  { label: 'Skills', sectionId: 'skills' },
  { label: 'Certifications', sectionId: 'certificates' },
  { label: 'Contact', sectionId: 'contact' },
];

const SOCIAL_LINKS = [
  {
    name: 'GitHub',
    href: 'https://github.com/NhlingoTheDon',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[20px] h-[20px]" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[20px] h-[20px]" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-9.5 14v-6.5H7V17h2.5zM8.25 9.35a1.45 1.45 0 1 0 0-2.9 1.45 1.45 0 0 0 0 2.9zM17 17v-3.55c0-1.9-1.02-2.79-2.37-2.79-1.09 0-1.58.6-1.85 1.02v-.87H10.3c.03.65 0 6.19 0 6.19h2.48v-3.46c0-.18.01-.37.07-.5.15-.37.49-.75 1.07-.75.75 0 1.06.57 1.06 1.41V17H17z" />
      </svg>
    ),
  },
];

const MATRIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const MATRIX_LENGTH = 5400;

function generateRandomString(length: number): string {
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += MATRIX_CHARS.charAt(Math.floor(Math.random() * MATRIX_CHARS.length));
  }
  return result;
}

export function FooterSection() {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const gradientRef = useRef<HTMLDivElement | null>(null);
  const charsRef = useRef<HTMLDivElement | null>(null);
  const lastShuffleRef = useRef(0);
  const reducedMotionRef = useRef(false);

  const [isHovered, setIsHovered] = useState(false);
  const [randomText, setRandomText] = useState('');

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRandomText(generateRandomString(MATRIX_LENGTH));
  }, []);

  const updateMask = useCallback((x: number, y: number) => {
    const mask = `radial-gradient(280px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, white 0%, rgba(255,255,255,0.65) 42%, transparent 100%)`;
    if (gradientRef.current) {
      gradientRef.current.style.maskImage = mask;
      gradientRef.current.style.webkitMaskImage = mask;
    }
    if (charsRef.current) {
      charsRef.current.style.maskImage = mask;
      charsRef.current.style.webkitMaskImage = mask;
    }
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    updateMask(event.clientX - rect.left, event.clientY - rect.top);

    if (!reducedMotionRef.current) {
      const now = performance.now();
      if (now - lastShuffleRef.current > 65) {
        lastShuffleRef.current = now;
        setRandomText(generateRandomString(MATRIX_LENGTH));
      }
    }
  };

  const handleScrollTo = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      aria-label="Site footer"
      className="relative z-10 w-full bg-black px-5 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-8 sm:pb-10"
    >
      {/* Seamless single-stroke rounded border panel with Evervault spotlight matrix hover effect */}
      <div
        ref={panelRef}
        onPointerEnter={(event) => {
          setIsHovered(true);
          handlePointerMove(event);
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setIsHovered(false)}
        className={`relative overflow-hidden w-full rounded-[28px] sm:rounded-[34px] border bg-black px-7 sm:px-12 lg:px-14 py-10 sm:py-14 lg:py-16 min-h-[300px] sm:min-h-[350px] lg:min-h-[390px] flex flex-col transition-colors duration-300 ${
          isHovered ? 'border-white/32' : 'border-white/20'
        }`}
      >
        {/* Evervault orange-navy-white radial spotlight gradient */}
        <div
          ref={gradientRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f74b00] via-[#0b1f4d] to-[#f8fafc] transition-opacity duration-500 ${
            isHovered ? 'opacity-82' : 'opacity-0'
          }`}
        />

        {/* Evervault regenerating monospace character matrix revealed inside the cursor spotlight */}
        <div
          ref={charsRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 mix-blend-overlay ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p className="font-mono text-[11px] leading-[1.35] font-bold tracking-[0.04em] text-white break-all whitespace-pre-wrap select-none p-2">
            {randomText}
          </p>
        </div>

        {/* Soft contrast veil keeping footer links crisp over the spotlight */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-black/28 transition-opacity duration-500 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-12 sm:gap-8">
          {/* Left navigation list */}
          <nav aria-label="Footer navigation" className="flex flex-col items-start gap-2.5 sm:gap-3">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={`#${link.sectionId}`}
                onClick={(event) => {
                  event.preventDefault();
                  handleScrollTo(link.sectionId);
                }}
                className="text-[20px] sm:text-[22px] lg:text-[23px] font-medium leading-[1.32] tracking-[-0.015em] text-[#fffdfd] [text-shadow:0_1px_10px_rgba(0,0,0,0.65)] transition-colors duration-150 hover:text-[#f74b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-black rounded-sm whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right social icons & contact details */}
          <div className="flex flex-col items-start sm:items-end gap-5 sm:gap-6">
            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="w-[44px] h-[44px] rounded-[11px] border border-white/25 bg-black/45 backdrop-blur-sm text-[#fffdfd] inline-flex items-center justify-center transition-colors duration-150 hover:border-[#f74b00] hover:text-[#f74b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  {social.icon}
                </a>
              ))}
            </div>

            <address className="not-italic flex flex-col items-start sm:items-end gap-3 text-[15px] sm:text-[16px] leading-[1.4] text-[#fffdfd]/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.75)] font-normal">
              <a
                href="mailto:nhlanhla.blessing.shabangu@gmail.com"
                className="inline-flex items-center gap-2.5 transition-colors duration-150 hover:text-[#f74b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-sm"
              >
                <Mail className="w-[17px] h-[17px] text-[#fffdfd]/85 shrink-0" strokeWidth={1.65} aria-hidden="true" />
                <span>nhlanhla.blessing.shabangu@gmail.com</span>
              </a>

              <span className="inline-flex items-center gap-2.5">
                <MapPin className="w-[17px] h-[17px] text-[#fffdfd]/85 shrink-0" strokeWidth={1.65} aria-hidden="true" />
                <span>Gauteng, South Africa</span>
              </span>
            </address>
          </div>
        </div>
      </div>
    </footer>
  );
}
