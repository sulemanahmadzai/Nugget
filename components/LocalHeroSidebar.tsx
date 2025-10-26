'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  MapPin,
  DollarSign,
  TrendingUp,
  Settings,
  Award,
} from 'lucide-react';

const menuItems = [
  {
    title: 'Dashboard',
    href: '/local-hero/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'My Cities',
    href: '/local-hero/dashboard/cities',
    icon: MapPin,
  },
  {
    title: 'Earnings',
    href: '/local-hero/dashboard/earnings',
    icon: DollarSign,
  },
  {
    title: 'Performance',
    href: '/local-hero/dashboard/performance',
    icon: TrendingUp,
  },
  {
    title: 'Settings',
    href: '/local-hero/dashboard/settings',
    icon: Settings,
  },
];

export function LocalHeroSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen pt-20 fixed left-0 top-0">
      <div className="px-4 py-6">
        <div className="flex items-center gap-2 mb-8 px-2">
          <Award className="h-6 w-6 text-[#8dbf65]" />
          <h2 className="text-lg font-semibold">Local Hero</h2>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#8dbf65] text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
