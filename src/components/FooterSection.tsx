import { Mail, MapPin, Phone } from 'lucide-react';

interface FooterLink {
  label: string;
  sectionId: string;
}

const FOOTER_LINKS: FooterLink[] = [
  { label: 'Home', sectionId: 'top' },
  { label: 'Projects', sectionId: 'projects' },
  { label: 'Solutions', sectionId: 'skills' },
  { label: 'Contact us', sectionId: 'contact' },
];

const SOCIAL_LINKS = [
  {
    name: 'WhatsApp',
    href: 'https://wa.me/27123456789',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        <path d="M9.5 9.2c.2-.4.5-.5.8-.5h.4c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.4.4c-.1.1-.2.3-.1.5.4.8 1.2 1.6 2 2 .2.1.4 0 .5-.1l.4-.4c.2-.1.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.4c0 .3-.1.6-.5.8-.5.3-1.2.4-2 .2a8.1 8.1 0 0 1-4.8-4.8c-.2-.8-.1-1.5.2-2z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[20px] h-[20px]" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: 'Dribbble',
    href: 'https://dribbble.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[20px] h-[20px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M8.56 3.75c4.37 6.03 6.02 9.42 8.03 17.72" />
        <path d="M19.13 5.09C15.22 9.14 10 10.44 3.25 10.94" />
        <path d="M21.05 12.84c-6.62-1.41-12.14 1-15.88 6.08" />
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

export function FooterSection() {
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
      {/* Seamless single-stroke rounded border panel with unbroken top-left corner join */}
      <div className="w-full rounded-[28px] sm:rounded-[34px] border border-white/20 bg-black px-7 sm:px-12 lg:px-14 py-10 sm:py-14 lg:py-16 min-h-[300px] sm:min-h-[350px] lg:min-h-[390px] flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-12 sm:gap-8">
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
                className="text-[20px] sm:text-[22px] lg:text-[23px] font-medium leading-[1.32] tracking-[-0.015em] text-[#fffdfd] transition-colors duration-150 hover:text-[#f74b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-black rounded-sm whitespace-nowrap"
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
                  className="w-[44px] h-[44px] rounded-[11px] border border-white/20 bg-white/[0.02] text-[#fffdfd] inline-flex items-center justify-center transition-colors duration-150 hover:border-[#f74b00] hover:text-[#f74b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  {social.icon}
                </a>
              ))}
            </div>

            <address className="not-italic flex flex-col items-start sm:items-end gap-3 text-[15px] sm:text-[16px] leading-[1.4] text-[#fffdfd]/85 font-normal">
              <a
                href="mailto:mail.me@domain.com"
                className="inline-flex items-center gap-2.5 transition-colors duration-150 hover:text-[#f74b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-sm"
              >
                <Mail className="w-[17px] h-[17px] text-[#fffdfd]/75 shrink-0" strokeWidth={1.65} aria-hidden="true" />
                <span>mail.me@domain.com</span>
              </a>

              <a
                href="tel:+27123456789"
                className="inline-flex items-center gap-2.5 tabular-nums transition-colors duration-150 hover:text-[#f74b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-sm"
              >
                <Phone className="w-[16px] h-[16px] text-[#fffdfd]/75 shrink-0" strokeWidth={1.65} aria-hidden="true" />
                <span>+27 12 345 6789</span>
              </a>

              <span className="inline-flex items-center gap-2.5 tabular-nums">
                <MapPin className="w-[17px] h-[17px] text-[#fffdfd]/75 shrink-0" strokeWidth={1.65} aria-hidden="true" />
                <span>T.C.N 12, 5132</span>
              </span>
            </address>
          </div>
        </div>
      </div>
    </footer>
  );
}
