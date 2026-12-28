import { Suspense, lazy, useState } from 'react';
import { SymbolWaveDivider } from './components/SymbolWaveDivider';
import { Navbar } from './components/Navbar';
import { CustomScrollbar } from './components/CustomScrollbar';
import { OrigamiFold } from './components/OrigamiFold';
import { RoleRoller } from './components/RoleRoller';
import { CustomCursor } from './components/CustomCursor';

const AboutEducationSection = lazy(() =>
  import('./components/AboutEducationSection').then((m) => ({ default: m.AboutEducationSection }))
);
const FlowGradientDivider = lazy(() =>
  import('./components/FlowGradientDivider').then((m) => ({ default: m.FlowGradientDivider }))
);
const ProjectsSection = lazy(() =>
  import('./components/ProjectsSection').then((m) => ({ default: m.ProjectsSection }))
);
const WaterBlendDivider = lazy(() =>
  import('./components/WaterBlendDivider').then((m) => ({ default: m.WaterBlendDivider }))
);
const SkillsSection = lazy(() =>
  import('./components/SkillsSection').then((m) => ({ default: m.SkillsSection }))
);
const CertificationsSection = lazy(() =>
  import('./components/CertificationsSection').then((m) => ({ default: m.CertificationsSection }))
);
const ContactSection = lazy(() =>
  import('./components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const FooterSection = lazy(() =>
  import('./components/FooterSection').then((m) => ({ default: m.FooterSection }))
);
const MenuOverlay = lazy(() =>
  import('./components/MenuOverlay').then((m) => ({ default: m.MenuOverlay }))
);
const ContactModal = lazy(() =>
  import('./components/ContactModal').then((m) => ({ default: m.ContactModal }))
);

const HERO_BG_IMAGE = '/assets/aistudio/ascii-art__3___1__baab7fcd.gif';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState<string | undefined>(undefined);
  const [bgReady, setBgReady] = useState(false);

  const openContact = (topic?: string) => {
    setContactTopic(topic);
    setContactOpen(true);
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-black/25 text-white flex flex-col justify-between overflow-x-clip">
      {/* Full-bleed animated ASCII portrait background */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none">
        <img
          src={HERO_BG_IMAGE}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setBgReady(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
            bgReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {/* Minimal edge scrims so the background stays clearly visible while keeping white copy legible */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15"
        />
      </div>

      <section className="relative z-10 min-h-[100dvh] w-full flex flex-col">
        <Navbar
          menuOpen={menuOpen}
          onOpenMenu={() => setMenuOpen(true)}
          onResetHome={() => {
            setMenuOpen(false);
            setContactOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        <main
          id="top"
          className="relative z-10 w-full flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-[76px] pt-16 sm:pt-20 lg:pt-[15vh] pb-12 sm:pb-14 lg:pb-[4vh]"
        >
          <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-[600px]">
              <RoleRoller />
            </div>

            <h1 className="text-[clamp(2.875rem,5.125vw,4.5rem)] font-medium leading-[1.13] tracking-[-0.02em] text-[#f74b00] lg:text-right">
              <OrigamiFold
                text="Nhlanhla Shabangu"
                inkColor="#f74b00"
                accentColor="#ff9d42"
                secondaryColor="#ffa94d"
              />
            </h1>
          </div>
        </main>

        {/* Soft bottom gradient fade eliminating the hard seam before the divider */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-40 bg-gradient-to-b from-transparent via-black/45 to-black/95"
        />
      </section>

      <SymbolWaveDivider />

      <Suspense fallback={null}>
        <AboutEducationSection />

        <FlowGradientDivider />

        <ProjectsSection />

        <WaterBlendDivider />

        <SkillsSection />

        <CertificationsSection />

        <ContactSection />

        <FooterSection />
      </Suspense>

      {menuOpen && (
        <Suspense fallback={null}>
          <MenuOverlay
            isOpen={menuOpen}
            onClose={() => setMenuOpen(false)}
            onOpenContact={openContact}
          />
        </Suspense>
      )}

      {contactOpen && (
        <Suspense fallback={null}>
          <ContactModal
            isOpen={contactOpen}
            initialTopic={contactTopic}
            onClose={() => setContactOpen(false)}
          />
        </Suspense>
      )}

      <CustomScrollbar hidden={menuOpen || contactOpen} />
      <CustomCursor />
    </div>
  );
}
