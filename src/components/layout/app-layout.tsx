
'use client';

import { usePathname, useRouter } from 'next/navigation';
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
              'flex items-center gap-3 transition-colors rounded-md',
              pathname === item.href
                ? 'bg-muted text-foreground shadow-sm font-bold ring-2 ring-primary'
                : 'text-muted-foreground font-medium hover:text-foreground hover:bg-muted',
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


function AppHeader() {
  const [open, setOpen] = React.useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false); 
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  
  const menuItems = useMemo(() => {
    return allMenuItems.filter(item => !item.admin || isAdmin);
  }, [isAdmin]);

  useEffect(() => {
    setIsMounted(true);
    const storedIsAdmin = localStorage.getItem('isAdmin');
    if (storedIsAdmin) {
      setIsAdmin(JSON.parse(storedIsAdmin));
    }
    
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut();
    localStorage.removeItem('isAdmin');
    router.push('/login');
  };

  if (!isMounted) {
    return (
       <header className="sticky top-0 flex h-16 items-center border-b bg-background px-4 md:px-6 z-50" />
    );
  }

  const getAvatarFallback = () => {
    if (user?.displayName) {
      return user.displayName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    if (isAdmin) return 'A';
    return 'L';
  }

  return (
    <header className="sticky top-0 flex h-16 items-center justify-between border-b bg-background px-4 md:px-6 z-50">
      
      <div className="flex items-center gap-4">
         <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold"
        >
          <Image src="/logo-net2.png" width={50} height={50} alt="One Learning Logo" />
          <span className="hidden font-bold sm:inline-block"></span>
        </Link>
      </div>
      
      <div className="flex-1 flex justify-center">
        <div className="hidden md:flex">
          <NavLinks menuItems={menuItems} />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
          <div className="md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                variant="outline"
                size="icon"
                className="shrink-0"
                >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
                 <Link
                    href="/"
                    className="flex items-center gap-2 text-lg font-semibold mb-4"
                    onClick={() => setOpen(false)}
                >
                    <Image src="/logo-net2.png" width={40} height={40} alt="One Learning Logo" />
                    <span className=""></span>
                </Link>
                <NavLinks isMobile onLinkClick={() => setOpen(false)} menuItems={menuItems} />
            </SheetContent>
            </Sheet>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full ring-2 ring-primary">
              <Avatar className="h-8 w-8">
                {user?.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
                <AvatarFallback>{getAvatarFallback()}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user?.displayName || (isAdmin ? 'Admin Account' : 'Learner Account')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
             <DropdownMenuItem>
              <CircleUser className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}


export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  return (
    <div className="flex flex-col min-h-screen">
      {!isLoginPage && <AppHeader />}
      <main className="flex-1">{children}</main>
    </div>
  );
}
