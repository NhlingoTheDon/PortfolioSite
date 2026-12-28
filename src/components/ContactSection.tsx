import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Download } from 'lucide-react';
import { DraggableSticker } from './DraggableSticker';
import IsometricButton from './IsometricButton';

const CONTACT_BG_IMAGE = '/assets/aistudio/Monochrome_Halftone_Light_Gradient_031c854f.png';
const HAND_PHONE_STICKER_SRC =
  '/assets/aistudio/Monochrome_Hand_Holding_Smartphone_Sticker_adcf03e7.png';
const CV_PDF_URL = '/assets/aistudio/LATEST_CV__IT__17079274.pdf';
const CV_DOWNLOAD_FILENAME = 'Nhlanhla_Shabangu_CV.pdf';

async function fetchVerifiedPdfBlobUrl(): Promise<string> {
  const response = await fetch(CV_PDF_URL, {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch CV (${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  const header = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
  const isPdf =
    header.length === 4 &&
    header[0] === 0x25 && // %
    header[1] === 0x50 && // P
    header[2] === 0x44 && // D
    header[3] === 0x46; // F
  if (!isPdf) {
    throw new Error('Downloaded file did not contain valid PDF data.');
  }
  const pdfBlob = new Blob([buffer], { type: 'application/pdf' });
  return URL.createObjectURL(pdfBlob);
}

interface ContactFormState {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  message: string;
}

const INITIAL_FORM: ContactFormState = {
  firstName: '',
  lastName: '',
  email: '',
  company: '',
  message: '',
};

export function ContactSection() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<ContactFormState | null>(null);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [cvBlobUrl, setCvBlobUrl] = useState<string | null>(null);
  const [cvError, setCvError] = useState('');

  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    fetchVerifiedPdfBlobUrl()
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setCvBlobUrl(url);
        setCvError('');
      })
      .catch(() => {
        // Fallback will retry on click if preload failed
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, []);

  const handleCvDownloadClick = async (
    event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => {
    setCvError('');
    if (cvBlobUrl) {
      return;
    }

    event.preventDefault();
    try {
      const url = await fetchVerifiedPdfBlobUrl();
      setCvBlobUrl(url);
      const tempLink = document.createElement('a');
      tempLink.href = url;
      tempLink.download = CV_DOWNLOAD_FILENAME;
      tempLink.style.display = 'none';
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
    } catch {
      setCvError('Unable to download CV right now. Please try again.');
    }
  };

  const handleCardPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = x - cx;
    const dy = y - cy;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

    if (ringRef.current) {
      ringRef.current.style.background = `conic-gradient(from ${angleDeg.toFixed(1)}deg at 50% 50%, rgba(255,255,255,0.95) 0deg, rgba(130,220,255,0.85) 18deg, rgba(64,72,96,0.35) 55deg, rgba(255,255,255,0.88) 128deg, rgba(255,198,92,0.82) 150deg, rgba(215,96,255,0.45) 172deg, rgba(38,40,48,0.28) 215deg, rgba(145,212,255,0.75) 295deg, rgba(255,255,255,0.95) 360deg)`;
    }

    if (glowRef.current) {
      glowRef.current.style.background = `radial-gradient(280px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(190, 218, 255, 0.24) 0%, rgba(255, 194, 128, 0.14) 36%, rgba(168, 120, 255, 0.08) 62%, transparent 80%)`;
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rx = -(dy / Math.max(1, cy)) * 1.4;
      const ry = (dx / Math.max(1, cx)) * 1.4;
      card.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
  };

  const handleCardPointerLeave = () => {
    setIsCardHovered(false);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    }
  };

  const handleChange =
    (field: keyof ContactFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
      if (error) setError('');
    };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const firstName = form.firstName.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!firstName) {
      setError('Please enter your first name.');
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message) {
      setError('Please tell us how we can help.');
      return;
    }

    setError('');
    setSubmitted({
      firstName,
      lastName: form.lastName.trim(),
      email,
      company: form.company.trim(),
      message,
    });
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setError('');
    setSubmitted(null);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative z-10 w-full bg-black px-6 sm:px-12 lg:px-16 xl:px-[76px] py-24 sm:py-28 lg:py-36"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {/* Full-bleed monochrome halftone light gradient background */}
        <img
          src={CONTACT_BG_IMAGE}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none z-0"
        />

        {/* Seamless top transition from the Certifications section fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black via-black/85 to-transparent z-0"
        />

        {/* Subtle scrim keeping the halftone texture vivid while preventing harsh glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/20 z-0"
        />

        {/* Seamless bottom gradient dissolving the halftone texture smoothly into the pure black footer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 sm:h-52 z-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.22) 28%, rgba(0, 0, 0, 0.58) 58%, rgba(0, 0, 0, 0.9) 84%, #000000 100%)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
        {/* Left column: Smartphone sticker above Hero-matched display heading & subtext */}
        <div className="lg:col-span-5 lg:pt-0">
          <div className="mb-5 sm:mb-6 lg:-mt-14 flex justify-start">
            <DraggableSticker
              sectionRef={sectionRef}
              src={HAND_PHONE_STICKER_SRC}
              alt="Monochrome halftone hand holding a smartphone sticker"
              ariaLabel="Decorative monochrome hand holding a smartphone sticker with extra-bendy hover peel effect"
              imgWidth={1133}
              imgHeight={1388}
              restRotation={0}
              draggable={false}
              edgeBend={1.65}
              className="w-[140px] sm:w-[162px] lg:w-[180px] xl:w-[196px]"
            />
          </div>

          <h2
            id="contact-heading"
            className="text-[clamp(2.875rem,5.125vw,4.5rem)] font-medium leading-[1.13] tracking-[-0.02em] text-[#f74b00]"
          >
            Get in Touch.
          </h2>
          <p className="mt-6 max-w-[440px] text-[18.75px] sm:text-[20px] leading-[1.55] text-[#fffdfd]/85 font-normal">
            I&apos;m open to junior software engineering roles, internships and
            collaborations. Tell me about the role or project, and I&apos;ll get
            back to you as soon as I can
          </p>
          <div className="mt-12 mb-4 max-w-[440px] flex flex-col items-center">
            <IsometricButton
              label="Download CV"
              link={cvBlobUrl ?? CV_PDF_URL}
              download={CV_DOWNLOAD_FILENAME}
              onClick={handleCvDownloadClick}
              newTab={false}
              addIcon
              icon={{
                side: 'right',
                node: <Download className="w-[16px] h-[16px]" strokeWidth={2.2} aria-hidden="true" />,
                color: '#89CFF0',
                hoverColor: '#FFFFFF',
              }}
              padding="18px 34px"
              rounded={45}
              gap={10}
              font={{
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
              colors={{
                fill: '#0E1822',
                textColor: '#89CFF0',
                hoverTextColor: '#FFFFFF',
              }}
              prism={{
                color: '#89CFF0',
                float: 8,
                hoverFloat: 7,
                thickness: 15,
                intensity: 100,
              }}
            />
            {cvError && (
              <p className="mt-3 text-[13px] text-[#ff7d3a] text-center" role="alert">
                {cvError}
              </p>
            )}
          </div>
        </div>

        {/* Right column: Bordered dark glass contact form card with chromatic liquid-metal hover effect */}
        <div className="lg:col-span-7 relative">
          {/* Outer chromatic dispersion light bloom tracking the cursor around the form */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-6 rounded-[24px] blur-2xl z-0 transition-opacity duration-300 ${
              isCardHovered ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div
            ref={cardRef}
            onPointerEnter={() => setIsCardHovered(true)}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className="relative z-10 rounded-xl border border-white/25 bg-black/78 backdrop-blur-md p-6 sm:p-10 shadow-[0_24px_64px_rgba(0,0,0,0.7),inset_0_0_24px_rgba(0,0,0,0.72)] transition-[transform,border-color,box-shadow] duration-250 ease-out will-change-transform motion-reduce:transform-none"
          >
            {/* Liquid-chrome chromatic conic border ring masked strictly to the perimeter */}
            <div
              ref={ringRef}
              aria-hidden="true"
              style={{
                padding: '2px',
                background:
                  'conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.95) 0deg, rgba(130,220,255,0.85) 18deg, rgba(64,72,96,0.35) 55deg, rgba(255,255,255,0.88) 128deg, rgba(255,198,92,0.82) 150deg, rgba(215,96,255,0.45) 172deg, rgba(38,40,48,0.28) 215deg, rgba(145,212,255,0.75) 295deg, rgba(255,255,255,0.95) 360deg)',
                WebkitMask:
                  'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                maskComposite: 'exclude',
              }}
              className={`pointer-events-none absolute -inset-[1px] rounded-xl z-20 transition-opacity duration-300 ${
                isCardHovered ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Subtle inner shadow & metallic rim bevel echoed from the reference */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),inset_0_-1px_1px_rgba(130,210,255,0.22),inset_0_0_28px_rgba(0,0,0,0.8)] z-10 transition-opacity duration-300 ${
                isCardHovered ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {submitted ? (
              <div className="relative z-10 py-10 sm:py-14 flex flex-col items-center text-center animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-[#f74b00] text-white inline-flex items-center justify-center">
                  <Check className="w-6 h-6" strokeWidth={2.25} />
                </div>
                <h3 className="mt-6 text-[28px] sm:text-[32px] font-medium leading-[1.15] tracking-[-0.02em] text-[#fffdfd]">
                  Message sent.
                </h3>
                <p className="mt-3 max-w-[420px] text-[16px] leading-[1.55] text-[#fffdfd]/75">
                  Thank you, {submitted.firstName}. Your message has been
                  received and we&apos;ll reply to{' '}
                  <span className="text-[#fffdfd] font-medium break-all">
                    {submitted.email}
                  </span>{' '}
                  soon.
                </p>

                <dl className="mt-8 w-full max-w-[420px] border-t border-white/15 pt-5 space-y-2.5 text-[14px] text-left">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#fffdfd]/60">Name</dt>
                    <dd className="text-[#fffdfd] font-medium text-right">
                      {submitted.lastName
                        ? `${submitted.firstName} ${submitted.lastName}`
                        : submitted.firstName}
                    </dd>
                  </div>
                  {submitted.company && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#fffdfd]/60">Company</dt>
                      <dd className="text-[#fffdfd] font-medium text-right">
                        {submitted.company}
                      </dd>
                    </div>
                  )}
                </dl>

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-9 h-[44px] pl-6 pr-1.5 rounded-full bg-[#f74b00] text-white inline-flex items-center gap-3 text-[12.5px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#e04400] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  <span>Send another</span>
                  <span className="w-[32px] h-[32px] rounded-full bg-white text-black inline-flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-[15px] h-[15px]" strokeWidth={2.2} />
                  </span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="relative z-10 space-y-6"
                noValidate
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                  <div>
                    <label
                      htmlFor="contact-first-name"
                      className="block text-[13.5px] font-medium text-[#fffdfd]/75 mb-2"
                    >
                      First name
                    </label>
                    <input
                      id="contact-first-name"
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      value={form.firstName}
                      onChange={handleChange('firstName')}
                      placeholder="Sfiso"
                      className="w-full h-[48px] px-4 rounded-lg bg-black/55 border border-white/20 text-[15px] text-[#fffdfd] placeholder:text-white/40 transition-colors duration-150 focus:outline-none focus:border-[#f74b00] focus:ring-1 focus:ring-[#f74b00]/45"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-last-name"
                      className="block text-[13.5px] font-medium text-[#fffdfd]/75 mb-2"
                    >
                      Last name
                    </label>
                    <input
                      id="contact-last-name"
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      value={form.lastName}
                      onChange={handleChange('lastName')}
                      placeholder="Ncwane"
                      className="w-full h-[48px] px-4 rounded-lg bg-black/55 border border-white/20 text-[15px] text-[#fffdfd] placeholder:text-white/40 transition-colors duration-150 focus:outline-none focus:border-[#f74b00] focus:ring-1 focus:ring-[#f74b00]/45"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[13.5px] font-medium text-[#fffdfd]/75 mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange('email')}
                      placeholder="Sfiso.Ncwane@gmail.com"
                      className="w-full h-[48px] px-4 rounded-lg bg-black/55 border border-white/20 text-[15px] text-[#fffdfd] placeholder:text-white/40 transition-colors duration-150 focus:outline-none focus:border-[#f74b00] focus:ring-1 focus:ring-[#f74b00]/45"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-[13.5px] font-medium text-[#fffdfd]/75 mb-2"
                    >
                      Company name
                    </label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      value={form.company}
                      onChange={handleChange('company')}
                      placeholder="e.g., Google, Amazon"
                      className="w-full h-[48px] px-4 rounded-lg bg-black/55 border border-white/20 text-[15px] text-[#fffdfd] placeholder:text-white/40 transition-colors duration-150 focus:outline-none focus:border-[#f74b00] focus:ring-1 focus:ring-[#f74b00]/45"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[13.5px] font-medium text-[#fffdfd]/75 mb-2"
                  >
                    What&apos;s on your mind?
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    value={form.message}
                    onChange={handleChange('message')}
                    placeholder="Tell me about the role or project..."
                    className="w-full min-h-[168px] px-4 py-3.5 rounded-lg bg-black/55 border border-white/20 text-[15px] leading-[1.55] text-[#fffdfd] placeholder:text-white/40 transition-colors duration-150 focus:outline-none focus:border-[#f74b00] focus:ring-1 focus:ring-[#f74b00]/45 resize-y"
                  />
                </div>

                {error && (
                  <p
                    className="text-[13.5px] font-medium text-[#ff7d3a] text-center"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <div className="pt-2 flex justify-center">
                  <button
                    type="submit"
                    className="h-[44px] pl-6 pr-1.5 rounded-full bg-[#f74b00] text-white inline-flex items-center gap-3 text-[12.5px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#e04400] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                  >
                    <span>Send message</span>
                    <span className="w-[32px] h-[32px] rounded-full bg-white text-black inline-flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-[15px] h-[15px]" strokeWidth={2.2} />
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
