
'use client';

import { useState, useMemo, useEffect } from 'react';
import EmployeeCard from '@/components/employees/employee-card';
import { getEmployees } from '@/lib/services';
import type { Employee } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/dashboard/stat-card';
import {
  Search,
  Users,
  UserCheck,
  TrendingUp,
  Building,
  Upload,
  UserPlus,
  Loader2,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useRouter } from 'next/navigation';

export default function EmployeesPage() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to the admin page where this functionality now lives.
    router.replace('/admin');
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 className="h-10 w-10 animate-spin" />
      <p className="ml-4">Redirecting...</p>
    </div>
  );
}
