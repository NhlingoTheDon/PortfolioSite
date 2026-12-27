import type { ReactNode } from 'react';
import { Braces, Cloud, Code2, Database, FileCode2 } from 'lucide-react';
import { CardBody, CardContainer, CardItem } from './ThreeDCard';

const CERTIFICATIONS_BG_IMAGE = '/assets/aistudio/Cinematic_Amber_and_Crimson_Light_Streaks_adce61ec.png';

interface CertificationItem {
  code: string;
  title: string;
  issuer: string;
  description: string;
  icon: ReactNode;
}

const CERTIFICATIONS: CertificationItem[] = [
  {
    code: 'DP-900',
    title: 'Azure Data Fundamentals',
    issuer: 'Microsoft Certified',
    description:
      'Foundational knowledge of core data concepts, relational and non-relational workloads, analytics, and modern data services on Microsoft Azure.',
    icon: <Database className="w-[26px] h-[26px]" strokeWidth={1.6} aria-hidden="true" />,
  },
  {
    code: 'AZ-900',
    title: 'Azure Fundamentals',
    issuer: 'Microsoft Certified',
    description:
      'Core understanding of cloud computing concepts, Azure architecture, compute, networking, storage, security, governance, and cost management.',
    icon: <Cloud className="w-[26px] h-[26px]" strokeWidth={1.6} aria-hidden="true" />,
  },
  {
    code: 'AZ-204',
    title: 'Azure Developer Associate',
    issuer: 'Microsoft Certified',
    description:
      'Building, deploying, and maintaining end-to-end cloud applications with Azure compute, storage, APIs, authentication, and monitoring.',
    icon: <Code2 className="w-[26px] h-[26px]" strokeWidth={1.6} aria-hidden="true" />,
  },
  {
    code: 'ITS',
    title: 'HTML and CSS',
    issuer: 'Information Technology Specialist',
    description:
      'Semantic HTML5 document structure, responsive CSS3 layouts, accessibility practices, modern styling systems, and cross-browser standards.',
    icon: <FileCode2 className="w-[26px] h-[26px]" strokeWidth={1.6} aria-hidden="true" />,
  },
  {
    code: 'ITS',
    title: 'JavaScript',
    issuer: 'Information Technology Specialist',
    description:
      'Core JavaScript fundamentals including functions, objects, DOM manipulation, event handling, debugging, and interactive web logic.',
    icon: <Braces className="w-[26px] h-[26px]" strokeWidth={1.6} aria-hidden="true" />,
  },
];

export function CertificationsSection() {
  return (
    <section
      id="certificates"
      aria-labelledby="certificates-heading"
      className="relative z-10 w-full overflow-hidden bg-black px-6 sm:px-12 lg:px-16 xl:px-[76px] py-24 sm:py-28 lg:py-32"
    >
      {/* Full-bleed cinematic amber and crimson light streaks background */}
      <img
        src={CERTIFICATIONS_BG_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none z-0"
      />

      {/* Seamless top color-matched bridge: exact mirror of Soft Skills bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 sm:h-52 z-0"
        style={{
          background:
            'linear-gradient(to right, #061e29 0%, #07202d 28%, #0c1f33 52%, #181a28 74%, #2e2022 89%, #3d2822 100%)',
          maskImage:
            'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.92) 16%, rgba(0,0,0,0.6) 44%, rgba(0,0,0,0.22) 74%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.92) 16%, rgba(0,0,0,0.6) 44%, rgba(0,0,0,0.22) 74%, transparent 100%)',
        }}
      />
      {/* Gentle warm crimson-amber kiss carrying the right-side glow from Soft Skills into Certifications */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-48 z-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 85% at 86% 0%, rgba(225, 76, 18, 0.16) 0%, rgba(160, 46, 14, 0.06) 52%, rgba(0, 0, 0, 0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black via-black/75 to-transparent z-0"
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto">
        <div>
          <h2
            id="certificates-heading"
            className="text-[clamp(2rem,3.4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#fffdfd]"
          >
            Certifications
          </h2>
          <div aria-hidden="true" className="mt-3 h-[3px] w-14 bg-[#f74b00]" />
        </div>

        <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {CERTIFICATIONS.map((cert) => (
            <CardContainer key={`${cert.code}-${cert.title}`} containerClassName="h-full">
              <CardBody className="group relative rounded-[14px] bg-black/72 backdrop-blur-md border border-white/22 p-7 sm:p-8 lg:p-9 flex flex-col transition-[border-color,background-color,box-shadow] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#f74b00]/80 hover:bg-black/84 hover:shadow-[0_22px_50px_rgba(0,0,0,0.82),0_0_28px_rgba(247,75,0,0.2)]">
                <CardItem
                  translateZ={52}
                  className="text-[#fffdfd] transition-colors duration-200 group-hover:text-[#f74b00]"
                >
                  {cert.icon}
                </CardItem>

                <CardItem
                  as="h3"
                  translateZ={40}
                  className="mt-6 text-[20px] sm:text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-[#fffdfd]"
                >
                  {cert.code === 'ITS' ? `ITS ${cert.title}` : `${cert.code}: ${cert.title}`}
                </CardItem>

                <CardItem
                  as="p"
                  translateZ={30}
                  className="mt-2 text-[13px] font-medium text-[#f74b00]/90"
                >
                  {cert.issuer}
                </CardItem>

                <CardItem
                  as="p"
                  translateZ={20}
                  className="mt-3.5 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#fffdfd]/75 font-normal"
                >
                  {cert.description}
                </CardItem>
              </CardBody>
            </CardContainer>
          ))}
        </div>
      </div>
    </section>
  );
}
