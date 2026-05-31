'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  {
    href: '/settings/account',
    label: 'Konto',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    href: '/settings/security',
    label: 'Sicherheit',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
];

export default function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="settings-sidebar" aria-label="Einstellungsnavigation">
      <nav>
        <ul className="settings-nav" role="list">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`settings-nav-link${pathname === item.href ? ' settings-nav-link-active' : ''}`}
                aria-current={pathname === item.href ? 'page' : undefined}
              >
                {item.icon}
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
