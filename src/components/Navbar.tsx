import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Menu, Search, X } from 'lucide-react';
import { CrafffolioLogo } from './CrafffolioLogo';

interface NavbarProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
  onOpenContact: (topic?: string) => void;
  onResetHome: () => void;
}

type NavKey = 'home' | 'about' | 'education' | 'projects' | 'skills' | 'certificates' | 'contact';

const navItems: Array<{ key: NavKey; label: string; sectionId?: string; topic?: string }> = [
  { key: 'home', label: 'Home', sectionId: 'top' },
  { key: 'about', label: 'About', sectionId: 'about' },
  { key: 'education', label: 'Education', sectionId: 'education' },
  { key: 'projects', label: 'Projects', sectionId: 'projects' },
  { key: 'skills', label: 'Skills', sectionId: 'skills' },
  { key: 'certificates', label: 'Certificates', sectionId: 'certificates' },
  { key: 'contact', label: 'Contact', sectionId: 'contact', topic: 'General Inquiry' },
];

export function Navbar({ menuOpen, onOpenMenu: _onOpenMenu, onOpenContact, onResetHome }: NavbarProps) {
  const [activeKey, setActiveKey] = useState<NavKey>('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdownSource, setDropdownSource] = useState<'header' | 'sticky' | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [query, setQuery] = useState('');

  const headerDropdownRef = useRef<HTMLDivElement | null>(null);
  const stickyDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const contactEl = document.getElementById('contact');
      const certificatesEl = document.getElementById('certificates');
      const skillsEl = document.getElementById('skills');
      const projectsEl = document.getElementById('projects');
      const educationEl = document.getElementById('education');
      const aboutEl = document.getElementById('about');
      const scrollY = window.scrollY;
      const offset = window.innerHeight * 0.4;
      const scrolledPastHeader = scrollY > 110;

      setIsScrolled(scrolledPastHeader);
      setDropdownSource((prev) => {
        if (prev === 'header' && scrolledPastHeader) return null;
        if (prev === 'sticky' && !scrolledPastHeader) return null;
        return prev;
      });

      if (contactEl && scrollY + offset >= contactEl.offsetTop) {
        setActiveKey('contact');
      } else if (certificatesEl && scrollY + offset >= certificatesEl.offsetTop) {
        setActiveKey('certificates');
      } else if (skillsEl && scrollY + offset >= skillsEl.offsetTop) {
        setActiveKey('skills');
      } else if (projectsEl && scrollY + offset >= projectsEl.offsetTop) {
        setActiveKey('projects');
      } else if (educationEl && scrollY + offset >= educationEl.offsetTop) {
        setActiveKey('education');
      } else if (aboutEl && scrollY + offset >= aboutEl.offsetTop) {
        setActiveKey('about');
      } else {
        setActiveKey('home');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen && !dropdownSource) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setDropdownSource(null);
        setQuery('');
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        dropdownSource === 'header' &&
        headerDropdownRef.current &&
        !headerDropdownRef.current.contains(target)
      ) {
        setDropdownSource(null);
      } else if (
        dropdownSource === 'sticky' &&
        stickyDropdownRef.current &&
        !stickyDropdownRef.current.contains(target)
      ) {
        setDropdownSource(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [searchOpen, dropdownSource]);

  const handleNavClick = (item: (typeof navItems)[number]) => {
    setActiveKey(item.key);
    setSearchOpen(false);
    setDropdownSource(null);
    setQuery('');

    if (item.sectionId === 'top') {
      onResetHome();
      return;
    }

    if (item.sectionId) {
      const target = document.getElementById(item.sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    onOpenContact(item.topic);
  };

  const filteredItems = navItems.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  const renderDropdownPanel = (align: 'left' | 'right' | 'bottom-left') => {
    const panel = (
      <div
        role="menu"
        aria-label="Section navigation menu"
        className={`${
          align === 'bottom-left'
            ? 'origin-bottom-left'
            : `absolute top-full mt-2.5 ${
                align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right'
              }`
        } w-[224px] rounded-[26px] bg-black/78 backdrop-blur-xl border border-white/20 p-2 shadow-[0_18px_48px_rgba(0,0,0,0.55)] animate-slide-up`}
      >
      <div className="flex flex-col gap-1">
        {navItems.map((item) => {
          const isActive = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              onClick={() => handleNavClick(item)}
              aria-current={isActive ? 'page' : undefined}
              className={`group w-full h-[38px] px-4 rounded-full text-[13.5px] tracking-[-0.005em] flex items-center justify-between whitespace-nowrap transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                isActive
                  ? 'bg-white text-black font-semibold'
                  : 'bg-transparent text-[#fffdfd]/85 hover:text-white hover:bg-white/10 font-medium'
              }`}
            >
              <span>{item.label}</span>
              <ArrowUpRight
                className={`w-3.5 h-3.5 transition-opacity duration-150 ${
                  isActive ? 'text-black/75 opacity-100' : 'text-white/45 opacity-0 group-hover:opacity-100'
                }`}
                strokeWidth={2}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-2 pt-2 border-t border-white/12">
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            setDropdownSource(null);
            onOpenContact('General Inquiry');
          }}
          className="w-full h-[40px] pl-4 pr-1.5 rounded-full bg-[#f74b00] text-white inline-flex items-center justify-between text-[12px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap transition-all duration-150 hover:bg-[#e04400] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <span>Let&apos;s Talk</span>
          <span className="w-[28px] h-[28px] rounded-full bg-white text-black inline-flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-[14px] h-[14px]" strokeWidth={2.2} />
          </span>
        </button>
        </div>
      </div>
    );

    if (align === 'bottom-left') {
      return (
        <div className="absolute bottom-full mb-2.5 left-0">
          {panel}
        </div>
      );
    }

    return panel;
  };

  return (
    <>
      <header className="relative z-20 w-full bg-transparent px-6 sm:px-12 lg:px-16 xl:px-[76px] pt-7 sm:pt-9 lg:pt-[36px]">
        <div className="flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Portfolio wordmark (no N logo) */}
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              setActiveKey('home');
              onResetHome();
            }}
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-black rounded-sm"
            aria-label="Portfolio home"
          >
            <CrafffolioLogo />
          </a>

          {/* Zone 2: Center pill navigation bar (transparent with hairline border) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-transparent border border-white/20"
          >
            {navItems.map((item) => {
              const isActive = activeKey === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`h-[38px] lg:px-3.5 xl:px-5 rounded-full text-[13.5px] tracking-[-0.005em] whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isActive
                      ? 'bg-white text-black font-semibold'
                      : 'bg-transparent text-[#fffdfd]/85 hover:text-white font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Circular utility buttons + orange CTA pill with white arrow circle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDropdownSource(null);
                setSearchOpen((prev) => !prev);
              }}
              aria-label={searchOpen ? 'Close quick search' : 'Search sections'}
              aria-expanded={searchOpen}
              className="w-[44px] h-[44px] rounded-full bg-transparent border border-white/20 text-white inline-flex items-center justify-center transition-colors duration-150 hover:border-white/45 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {searchOpen ? (
                <X className="w-[17px] h-[17px]" strokeWidth={1.75} />
              ) : (
                <Search className="w-[17px] h-[17px]" strokeWidth={1.75} />
              )}
            </button>

            <div ref={headerDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setDropdownSource((prev) => (prev === 'header' ? null : 'header'));
                }}
                aria-label={dropdownSource === 'header' ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={dropdownSource === 'header' || menuOpen}
                aria-haspopup="menu"
                className={`w-[44px] h-[44px] rounded-full border text-white inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                  dropdownSource === 'header'
                    ? 'bg-white/15 border-white/45'
                    : 'bg-transparent border-white/20 hover:border-white/45'
                }`}
              >
                {dropdownSource === 'header' ? (
                  <X className="w-[17px] h-[17px]" strokeWidth={1.75} />
                ) : (
                  <Menu className="w-[18px] h-[18px]" strokeWidth={1.75} />
                )}
              </button>

              {dropdownSource === 'header' && renderDropdownPanel('right')}
            </div>

            <button
              type="button"
              onClick={() => onOpenContact('General Inquiry')}
              className="h-[44px] pl-5 pr-1.5 rounded-full bg-[#f74b00] text-white inline-flex items-center gap-3 text-[12.5px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#e04400] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <span>Let&apos;s Talk</span>
              <span className="w-[32px] h-[32px] rounded-full bg-white text-black inline-flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-[15px] h-[15px]" strokeWidth={2.2} />
              </span>
            </button>
          </div>
        </div>

        {/* Quick-jump search panel anchored neatly under the transparent navbar */}
        {searchOpen && (
          <div
            role="dialog"
            aria-label="Quick search"
            className="mt-3 ml-auto w-full max-w-[360px] rounded-2xl bg-black/85 backdrop-blur-md border border-white/20 p-3 animate-slide-up"
          >
            <div className="flex items-center gap-2.5 px-3 h-[40px] rounded-full border border-white/15 bg-transparent">
              <Search className="w-4 h-4 text-white/60 shrink-0" strokeWidth={1.75} />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Jump to a section..."
                autoFocus
                className="w-full bg-transparent text-[14px] text-white placeholder:text-white/50 focus:outline-none"
              />
            </div>
            <ul className="mt-2 space-y-0.5">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(item)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-[14px] text-white/90 hover:bg-white/10 hover:text-white transition-colors duration-150 cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-white/50" strokeWidth={1.75} />
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-3 py-2 text-[13.5px] text-white/55">
                  No matching sections
                </li>
              )}
            </ul>
          </div>
        )}
      </header>

      {/* Sticky bottom-left circular menu trigger + upward dropdown portaled to body so z-50 floats above every section and divider */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={stickyDropdownRef}
            className="fixed bottom-5 left-5 sm:bottom-7 sm:left-8 lg:left-10 z-50"
            aria-hidden={!isScrolled}
          >
            <div
              className={`relative transition-all duration-200 ${
                isScrolled
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-2 pointer-events-none'
              }`}
            >
              <button
                type="button"
                tabIndex={isScrolled ? 0 : -1}
                onClick={() => {
                  setSearchOpen(false);
                  setDropdownSource((prev) => (prev === 'sticky' ? null : 'sticky'));
                }}
                aria-label={dropdownSource === 'sticky' ? 'Close quick navigation menu' : 'Open quick navigation menu'}
                aria-expanded={dropdownSource === 'sticky'}
                aria-haspopup="menu"
                className={`w-[44px] h-[44px] rounded-full border backdrop-blur-md text-white inline-flex items-center justify-center transition-all duration-150 active:scale-[0.97] cursor-pointer shadow-[0_10px_28px_rgba(0,0,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                  dropdownSource === 'sticky'
                    ? 'bg-white/18 border-white/45'
                    : 'bg-black/55 border-white/20 hover:bg-black/75 hover:border-white/45'
                }`}
              >
                {dropdownSource === 'sticky' ? (
                  <X className="w-[17px] h-[17px]" strokeWidth={1.75} />
                ) : (
                  <Menu className="w-[18px] h-[18px]" strokeWidth={1.75} />
                )}
              </button>

              {dropdownSource === 'sticky' && renderDropdownPanel('bottom-left')}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
