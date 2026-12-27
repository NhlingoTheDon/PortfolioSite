import { useEffect, useState } from 'react';

const ROLES = [
  { text: 'Software Engineer', color: 'text-[#f74b00]' },
  { text: 'Project Manager', color: 'text-[#ff9d42]' },
  { text: 'DevOps Engineer', color: 'text-[#38bdf8]' },
  { text: 'Web Developer', color: 'text-[#ff5a5f]' },
  { text: 'Full Stack Developer', color: 'text-[#ffb347]' },
];

const ROW_HEIGHT_REM = 2.475;
const INTERVAL_MS = 2200;

export function RoleRoller() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % ROLES.length);
    }, INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <p
      className="flex items-center gap-[0.45em] flex-wrap -translate-y-4 sm:-translate-y-6 lg:-translate-y-[10vh] text-[23.72px] sm:text-[25.3px] leading-[2.475rem] [word-spacing:0.2em] text-[#fffdfd] font-normal"
      aria-label="A junior Software Engineer, Project Manager, DevOps Engineer, Web Developer, and Full Stack Developer"
    >
      <span aria-hidden="true" className="shrink-0 whitespace-nowrap">
        A junior
      </span>
      <span
        aria-hidden="true"
        className="inline-block overflow-hidden h-[2.475rem] align-middle"
      >
        <span
          className="flex flex-col transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateY(-${index * ROW_HEIGHT_REM}rem)` }}
        >
          {ROLES.map((role) => (
            <span
              key={role.text}
              className={`h-[2.475rem] flex items-center whitespace-nowrap font-medium ${role.color}`}
            >
              {role.text}
            </span>
          ))}
        </span>
      </span>
    </p>
  );
}
