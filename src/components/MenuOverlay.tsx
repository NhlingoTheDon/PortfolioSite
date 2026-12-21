import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { CrafffolioLogo } from './CrafffolioLogo';

interface MenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenContact: (presetTopic?: string) => void;
}

const navItems = [
  { label: 'Home', description: 'Overview & studio focus', sectionId: 'top', topic: 'General Inquiry' },
  { label: 'About & Education', description: 'Background and academic timeline', sectionId: 'about', topic: 'General Inquiry' },
  { label: 'Projects', description: 'Scroll-driven showcase of selected builds', sectionId: 'projects', topic: 'Development' },
  { label: 'Skills', description: 'Tech tools, progress rings, and core strengths', sectionId: 'skills', topic: 'Development' },
  { label: 'Certificates', description: 'Azure and web development certifications', sectionId: 'certificates', topic: 'Development' },
  { label: 'Contact', description: 'Send a message directly', sectionId: 'contact', topic: 'General Inquiry' },
  { label: 'Web Design', description: 'Modern, responsive interfaces', topic: 'Web Design' },
  { label: 'Development', description: 'Fast, production-ready builds', topic: 'Development' },
  { label: 'Revisions & Care', description: 'Unlimited design revisions & 24/7 support', topic: 'Full Package' },
];

export function MenuOverlay({ isOpen, onClose, onOpenContact }: MenuOverlayProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div className="flex items-center justify-between px-6 sm:px-12 lg:px-16 xl:px-[76px] pt-8 sm:pt-10 lg:pt-[42px]">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-black rounded-sm"
          aria-label="Crafffolio home"
        >
          <CrafffolioLogo />
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="w-[62px] h-[46px] rounded-full bg-[#141414] border border-[#2E2E2E] text-white inline-flex items-center justify-center transition-colors duration-150 hover:bg-[#1F1F1F] hover:border-[#525252] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenContact();
            }}
            className="h-[46px] px-7 rounded-full bg-[#141414] border border-[#2E2E2E] text-white text-[14.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1F1F1F] hover:border-[#525252] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            Get In Touch
          </button>
        </div>
      </div>

      <nav
        className="px-6 sm:px-12 lg:px-16 xl:px-[76px] py-12 flex-1 flex flex-col justify-center max-w-4xl"
        aria-label="Primary menu"
      >
        <ul className="divide-y divide-[#1E1E1E] border-y border-[#1E1E1E]">
          {navItems.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (item.sectionId) {
                    const target = document.getElementById(item.sectionId);
                    if (target) {
                      target.scrollIntoView({ behavior: 'smooth' });
                    }
                  } else {
                    onOpenContact(item.topic);
                  }
                }}
                className="w-full py-6 sm:py-7 flex items-center justify-between gap-6 text-left group cursor-pointer focus-visible:outline-none focus-visible:bg-white/[0.04] transition-colors duration-150"
              >
                <div>
                  <span className="block text-[26px] sm:text-[36px] font-medium tracking-[-0.02em] text-white transition-transform duration-150 group-hover:translate-x-1">
                    {item.label}
                  </span>
                  <span className="block mt-1 text-[14px] text-[#8E8E8E]">
                    {item.description}
                  </span>
                </div>
                <ArrowUpRight
                  className="w-5 h-5 text-[#6E6E6E] shrink-0 transition-all duration-150 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-6 sm:px-12 lg:px-16 xl:px-[76px] pb-10 sm:pb-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[14px] text-[#8E8E8E]">
        <p>Unlimited Design Revisions · 24/7 Customer Support</p>
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenContact();
          }}
          className="inline-flex items-center justify-center rounded-full bg-white text-black px-7 h-[46px] text-[14.5px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E8E8E8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black self-start sm:self-auto"
        >
          Start Your Project
        </button>
      </div>
    </div>
  );
}
