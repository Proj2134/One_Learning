
'use client';

import { useState, useMemo, useEffect } from 'react';
import TrainingModuleCard, { TrainingModuleCardSkeleton } from '@/components/training/training-module-card';
import { getTrainingModules } from '@/lib/services';
import type { TrainingModule } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function TrainingPage() {
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    async function loadModules() {
      try {
        const fetchedModules = await getTrainingModules();
        setModules(fetchedModules);
      } catch (error) {
        console.error("Failed to fetch training modules:", error);
      } finally {
        setLoading(false);
      }
    }
    loadModules();
  }, []);

  const categories = useMemo(() => {
    const allCategories = modules.map(module => module.category);
    return ['all', ...Array.from(new Set(allCategories))];
  }, [modules]);

  const filteredModules = useMemo(() => {
    return modules.filter(module => {
      const matchesSearch =
        module.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        module.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        category === 'all' || module.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [modules, searchTerm, category]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Training Modules</h1>
        <p className="text-muted-foreground">
          Browse and enroll in training modules to enhance your skills.
        </p>
      </div>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            className="pl-8 w-full"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(cat => (
              <SelectItem key={cat} value={cat} className="capitalize">
                {cat === 'all' ? 'All Categories' : cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <TrainingModuleCardSkeleton key={i} />)}
        </div>
      ) : filteredModules.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredModules.map(module => (
            <TrainingModuleCard key={module.id} module={module} />
          ))}
        </div>
      ) : (
         <div className="text-center py-16 text-muted-foreground">
            <Search className="mx-auto h-12 w-12" />
            <h3 className="mt-4 text-lg font-medium text-foreground">
              No Modules Found
            </h3>
            <p className="mt-2 text-sm">
              Try adjusting your search or filter to find what you're looking
              for.
            </p>
          </div>
      )}
    </div>
  );
}
