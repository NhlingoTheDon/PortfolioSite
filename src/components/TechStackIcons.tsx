import { ReactNode } from 'react';
import {
  Boxes,
  CheckSquare,
  Database,
  Globe,
  Infinity as InfinityIcon,
  Kanban,
  Layers,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-react';

export interface TechIconItem {
  id: string;
  name: string;
  category: string;
  render: () => ReactNode;
}

function MonoBadge({ text, small = false }: { text: string; small?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <text
        x="12"
        y={small ? '14.5' : '15.2'}
        textAnchor="middle"
        fill="currentColor"
        fontSize={small ? '6.6' : '8.2'}
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, ui-sans-serif, sans-serif"
      >
        {text}
      </text>
    </svg>
  );
}

export const TECH_STACK_ITEMS: TechIconItem[] = [
  // 1. Programming languages
  {
    id: 'csharp',
    name: 'C#',
    category: 'Programming Language',
    render: () => <MonoBadge text="C#" />,
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Programming Language',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9.5 3.5c1.5 1.5-1.5 2.5 0 4" />
        <path d="M13.5 3c1.5 1.5-1.5 2.5 0 4" />
        <path d="M5 10.5h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4Z" />
        <path d="M16 11.5h2a2.5 2.5 0 0 1 0 5h-2" />
        <path d="M4.5 21h12" />
      </svg>
    ),
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Programming Language',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3c-3 0-4.2 1.2-4.2 3.2V9h8.4v2H6.5C4.5 11 3 12.2 3 14.5S4.5 18 6.5 18h2.3v-2.6" />
        <path d="M12 21c3 0 4.2-1.2 4.2-3.2V15H7.8v-2h9.7c2 0 3.5-1.2 3.5-3.5S19.5 6 17.5 6h-2.3v2.6" />
        <circle cx="9.8" cy="5.8" r="0.7" fill="currentColor" stroke="none" />
        <circle cx="14.2" cy="18.2" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Programming Language',
    render: () => <MonoBadge text="JS" />,
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Programming Language',
    render: () => <MonoBadge text="TS" />,
  },
  {
    id: 'dart',
    name: 'Dart',
    category: 'Programming Language',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 7 12 3l8 8v5l-4 4h-5L3 12V8.5L5 7Z" />
        <path d="M5 7l8 8 7-4" />
        <path d="M13 15v5" />
      </svg>
    ),
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'Language & Database',
    render: () => <Database className="w-full h-full" strokeWidth={1.6} />,
  },

  // 2. Frontend development
  {
    id: 'html5',
    name: 'HTML5',
    category: 'Frontend Development',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M4 3h16l-1.6 15.5L12 21l-6.4-2.5L4 3Z" />
        <path d="M16 7H8.5l.4 4H15l-.5 4.2-2.5.9-2.5-.9-.2-1.7" />
      </svg>
    ),
  },
  {
    id: 'css3',
    name: 'CSS3',
    category: 'Frontend Development',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M4 3h16l-1.6 15.5L12 21l-6.4-2.5L4 3Z" />
        <path d="M8.5 7.5h7.2l-.3 3.5H9.2" />
        <path d="M15.4 11l-.5 4.2-2.9.9-2.9-.9-.2-1.8" />
      </svg>
    ),
  },
  {
    id: 'react',
    name: 'React',
    category: 'Frontend Development',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    id: 'flutter',
    name: 'Flutter',
    category: 'Frontend Development',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M14.5 3 5 12.5l3 3L20.5 3h-6Z" />
        <path d="M14.5 11.5 9.5 16.5l3 3L20.5 11.5h-6Z" />
        <path d="M12.5 19.5 15 22h5.5l-5-5" />
      </svg>
    ),
  },

  // 3. Backend development
  {
    id: 'dotnet',
    name: '.NET',
    category: 'Backend Development',
    render: () => <MonoBadge text=".NET" small />,
  },
  {
    id: 'aspnet',
    name: 'ASP.NET',
    category: 'Backend Development',
    render: () => <Server className="w-full h-full" strokeWidth={1.6} />,
  },
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'Backend & Database',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12l1-8Z" />
      </svg>
    ),
  },

  // 4. Databases
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Database',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
        <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
      </svg>
    ),
  },
  {
    id: 'sqlserver',
    name: 'Microsoft SQL Server',
    category: 'Database',
    render: () => <MonoBadge text="MSSQL" small />,
  },

  // 5. Cloud & infrastructure
  {
    id: 'azure',
    name: 'Microsoft Azure',
    category: 'Cloud & Infrastructure',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
        <path d="M13.5 3.5 6.5 19.5H2.5L9.5 6l4-2.5Z" />
        <path d="M13.5 3.5 17 12l-6.5 5.5 11 2-8-16Z" />
      </svg>
    ),
  },
  {
    id: 'azure-app-services',
    name: 'Azure App Services',
    category: 'Cloud & Infrastructure',
    render: () => <Globe className="w-full h-full" strokeWidth={1.6} />,
  },
  {
    id: 'acr',
    name: 'Azure Container Registry',
    category: 'Cloud & Infrastructure',
    render: () => <Boxes className="w-full h-full" strokeWidth={1.6} />,
  },
  {
    id: 'entra-id',
    name: 'Microsoft Entra ID',
    category: 'Cloud & Infrastructure',
    render: () => <ShieldCheck className="w-full h-full" strokeWidth={1.6} />,
  },
  {
    id: 'cosmos-db',
    name: 'Azure Cosmos DB',
    category: 'Cloud & Infrastructure',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="5" />
        <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(-24 12 12)" />
        <circle cx="19.5" cy="9" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },

  // 6. DevOps & CI/CD
  {
    id: 'azure-devops',
    name: 'Azure DevOps',
    category: 'DevOps & CI/CD',
    render: () => <InfinityIcon className="w-full h-full" strokeWidth={1.7} />,
  },
  {
    id: 'github-actions',
    name: 'GitHub Actions',
    category: 'DevOps & CI/CD',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M10 8.8 15.5 12 10 15.2V8.8Z" />
      </svg>
    ),
  },
  {
    id: 'yaml',
    name: 'YAML',
    category: 'DevOps & CI/CD',
    render: () => <MonoBadge text="YAML" small />,
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'DevOps & CI/CD',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M3 13h14c1.2-1 2.2-1.1 3.2-.7-.3 1.4-1 2.4-2 3-.8 2.4-3.1 4.2-6.8 4.2-4.6 0-7.7-2.2-8.4-6.5Z" />
        <rect x="6" y="9.5" width="2.6" height="2.4" />
        <rect x="9.3" y="9.5" width="2.6" height="2.4" />
        <rect x="12.6" y="9.5" width="2.6" height="2.4" />
        <rect x="9.3" y="6.4" width="2.6" height="2.4" />
      </svg>
    ),
  },
  {
    id: 'git',
    name: 'Git',
    category: 'DevOps & CI/CD',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="7" cy="6" r="2.2" />
        <circle cx="7" cy="18" r="2.2" />
        <circle cx="17" cy="9" r="2.2" />
        <path d="M7 8.2v7.6" />
        <path d="M17 11.2c0 2.6-2 3.8-5 3.8H9.2" />
      </svg>
    ),
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'DevOps & CI/CD',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.47.08.65-.2.65-.45v-1.7c-2.65.58-3.2-1.15-3.2-1.15-.43-1.1-1.06-1.4-1.06-1.4-.86-.6.07-.58.07-.58.95.07 1.46.98 1.46.98.84 1.45 2.22 1.03 2.76.78.08-.6.33-1.02.6-1.26-2.12-.24-4.35-1.06-4.35-4.7 0-1.04.37-1.9.98-2.56-.1-.24-.42-1.22.1-2.53 0 0 .8-.26 2.62.98a9 9 0 0 1 4.76 0c1.82-1.24 2.62-.98 2.62-.98.52 1.31.2 2.29.1 2.53.61.66.98 1.52.98 2.56 0 3.65-2.23 4.46-4.36 4.7.35.3.65.88.65 1.78v2.64c0 .25.18.54.66.45A9.5 9.5 0 0 0 12 2.5Z" />
      </svg>
    ),
  },

  // 7. Testing & data
  {
    id: 'selenium',
    name: 'Selenium',
    category: 'Testing & Data',
    render: () => <MonoBadge text="Se" />,
  },
  {
    id: 'databricks',
    name: 'Databricks',
    category: 'Testing & Data',
    render: () => <Layers className="w-full h-full" strokeWidth={1.6} />,
  },

  // 8. Project management
  {
    id: 'github-projects',
    name: 'GitHub Projects',
    category: 'Project Management',
    render: () => <Kanban className="w-full h-full" strokeWidth={1.6} />,
  },
  {
    id: 'clickup',
    name: 'ClickUp',
    category: 'Project Management',
    render: () => (
      <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5.5 11.5 12 5.5l6.5 6" />
        <path d="M6.5 16.5c1.5 1.9 3.4 2.8 5.5 2.8s4-.9 5.5-2.8" />
      </svg>
    ),
  },
  {
    id: 'agile',
    name: 'Agile Workflows',
    category: 'Project Management',
    render: () => <RefreshCw className="w-full h-full" strokeWidth={1.6} />,
  },
  {
    id: 'task-management',
    name: 'Task Management',
    category: 'Project Management',
    render: () => <CheckSquare className="w-full h-full" strokeWidth={1.6} />,
  },
  {
    id: 'team-collab',
    name: 'Team Collaboration',
    category: 'Project Management',
    render: () => <Users className="w-full h-full" strokeWidth={1.6} />,
  },
];
