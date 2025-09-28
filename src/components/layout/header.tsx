
'use client';

import {
  BookOpen,
  HelpCircle,
  Lightbulb,
  Users,
  Settings,
  LogOut,
  CircleUser,
  LayoutDashboard,
  Menu,
  Shield,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { auth, signOut } from '@/lib/firebase';
import type { User } from 'firebase/auth';

const allMenuItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, admin: false },
  { href: '/training', label: 'Training', icon: BookOpen, admin: false },
  { href: '/quizzes', label: 'Quizzes', icon: HelpCircle, admin: false },
  { href: '/knowledge-base', label: 'Knowledge Base', icon: Lightbulb, admin: false },
  { href: '/admin', label: 'Admin', icon: Shield, admin: true },
];

function NavLinks({ isMobile = false, onLinkClick, menuItems }: { isMobile?: boolean, onLinkClick?: () => void, menuItems: typeof allMenuItems }) {
  const pathname = usePathname();
  return (
    <nav
      className={cn(
        'flex items-center gap-2',
        isMobile && 'flex-col items-start space-y-2'
      )}
    >
      {menuItems.map(item => {
        const Icon = item.icon;
        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onLinkClick}
            className={cn(
              'flex items-center gap-3 transition-colors font-medium rounded-md',
              pathname === item.href
                ? 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent',
              isMobile ? 'py-2 text-lg w-full px-4' : 'px-3 py-2 text-sm'
            )}
          >
            <Icon className="h-5 w-5" />
            <span className={isMobile ? '' : 'lg:inline'}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

// This is now defined in app-layout.tsx and we are keeping this as a placeholder for future changes
export function AppHeader() {
  return null;
}
