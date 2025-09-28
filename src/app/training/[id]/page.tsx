
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getDocument, getTrainingModules } from '@/lib/services';
import type { TrainingModule, ModuleSection, Resource } from '@/lib/data';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, BookOpen, Clock, ArrowLeft, ArrowRight, Video, Link as LinkIcon, FileText } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';


const resourceIcons: Record<Resource['type'], React.ElementType> = {
    video: Video,
    website: LinkIcon,
    document: FileText,
  };

export default function TrainingModulePage() {
  const params = useParams();
  const moduleId = params.id as string;
  const [module, setModule] = useState<TrainingModule | null>(null);
  const [allModules, setAllModules] = useState<TrainingModule[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);

  useEffect(() => {
    if (moduleId) {
      const fetchModuleData = async () => {
        setLoading(true);
        try {
            const [fetchedModule, allFetchedModules] = await Promise.all([
                getDocument<TrainingModule>('trainingModules', moduleId),
                getTrainingModules() // Assuming this fetches all modules sorted
            ]);
            setModule(fetchedModule);
            setAllModules(allFetchedModules);
        } catch (error) {
            console.error("Failed to fetch module data", error);
        } finally {
            setLoading(false);
        }
      };
      fetchModuleData();
    }
  }, [moduleId]);

  const moduleIndex = allModules.findIndex(m => m.id === moduleId);
  const prevModule = moduleIndex > 0 ? allModules[moduleIndex - 1] : null;
  const nextModule =
    moduleIndex < allModules.length - 1
      ? allModules[moduleIndex + 1]
      : null;

  if (loading) {
     return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-6">
          <Skeleton className="h-10 w-40" />
        </div>
        <Card className="max-w-4xl mx-auto overflow-hidden">
          <Skeleton className="aspect-video w-full" />
          <CardHeader>
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-1/2 mt-2" />
             <div className='pt-4'>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/4 mt-2" />
            </div>
          </CardHeader>
          <CardContent>
             <div className="w-full flex flex-col sm:flex-row justify-start sm:justify-around border-t border-b py-4 gap-4 sm:gap-8">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-24" />
             </div>
             <div className="mt-6 space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
             </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-6">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-10 w-40" />
          </CardFooter>
        </Card>
      </div>
     )
  }

  if (!module) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8">
        <h1 className="text-2xl font-bold mb-4">Training Module Not Found</h1>
        <p className="text-muted-foreground mb-8">
          Sorry, we couldn't find the module you're looking for.
        </p>
        <Button asChild>
          <Link href="/training">Back to Training Modules</Link>
        </Button>
      </div>
    );
  }
  
  const handleNext = () => {
    if (module.sections && currentSectionIndex < module.sections.length - 1) {
      setCurrentSectionIndex(currentSectionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(currentSectionIndex - 1);
    }
  };

  const moduleSections = module.sections || [];
  const currentSection = moduleSections[currentSectionIndex];
  const isFirstSection = currentSectionIndex === 0;
  const isLastSection = currentSectionIndex === moduleSections.length - 1;
  const progress = moduleSections.length > 0 ? ((currentSectionIndex + 1) / moduleSections.length) * 100 : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <Button variant="outline" asChild>
          <Link href="/training" className="inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Modules</span>
          </Link>
        </Button>
      </div>

      <Card className="max-w-4xl mx-auto overflow-hidden">
        {module.thumbnailUrl && (
          <div className="relative aspect-video w-full">
            <Image
              src={module.thumbnailUrl}
              alt={module.title}
              fill
              className="object-cover"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-2">
            <div>
              <CardTitle className="text-3xl font-bold">{module.title}</CardTitle>
              <CardDescription className="mt-2 text-base">
                {module.description}
              </CardDescription>
            </div>
            <Badge variant="secondary" className="capitalize text-sm h-fit whitespace-nowrap">
              {module.category}
            </Badge>
          </div>
           {moduleSections.length > 0 && (
            <div className='pt-4'>
                  <Progress value={progress} className="w-full" />
                  <p className="text-sm text-muted-foreground mt-2">Section {currentSectionIndex + 1} of {moduleSections.length}</p>
              </div>
           )}
        </CardHeader>
        <CardContent>
          <div className="w-full flex flex-col sm:flex-row justify-start sm:justify-around text-sm text-muted-foreground border-t border-b py-4 gap-4 sm:gap-8">
            <div className="flex items-center gap-2" title="Duration">
              <Clock className="h-5 w-5 text-primary" />
              <span className="font-medium text-base text-foreground">{module.duration}</span>
            </div>
            <div className="flex items-center gap-2" title="Lessons">
              <BookOpen className="h-5 w-5 text-primary" />
              <span className="font-medium text-base text-foreground">{module.lessons} lessons</span>
            </div>
            <div className="flex items-center gap-2" title="Enrolled">
              <Users className="h-5 w-5 text-primary" />
              <span className="font-medium text-base text-foreground">{module.enrolled} Enrolled</span>
            </div>
          </div>
          
          {currentSection ? (
            <>
              <div className="mt-6 prose prose-stone dark:prose-invert max-w-none">
                <h3>{currentSection.title}</h3>
                <p>
                  {currentSection.content}
                </p>
              </div>
              {currentSection.resources && currentSection.resources.length > 0 && (
                <div className="mt-6">
                  <Separator />
                  <h4 className="text-lg font-semibold my-4">Resources</h4>
                  <div className="space-y-3">
                    {currentSection.resources.map((resource) => {
                      const Icon = resourceIcons[resource.type] || LinkIcon;
                      return (
                        <a
                          key={resource.id}
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-md border bg-muted/50 hover:bg-muted transition-colors"
                        >
                          <Icon className="h-5 w-5 text-primary" />
                          <span className="text-sm font-medium text-foreground">{resource.title}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="mt-6 text-center text-muted-foreground py-8">
              <p>No content has been added to this module yet.</p>
            </div>
          )}

        </CardContent>
         <CardFooter className="flex justify-between border-t pt-6">
          {isFirstSection ? (
             <Button variant="outline" asChild disabled={!prevModule}>
               <Link
                href={prevModule ? `/training/${prevModule.id}` : '#'}
                className={cn(!prevModule && 'pointer-events-none opacity-50')}
               >
                 <ArrowLeft className="h-4 w-4 mr-2" />
                 Previous Module
               </Link>
             </Button>
           ) : (
            <Button variant="outline" onClick={handlePrev}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous Section
            </Button>
           )}

          {isLastSection ? (
             <Button asChild disabled={!nextModule}>
               <Link
                href={nextModule ? `/training/${nextModule.id}` : '#'}
                className={cn(!nextModule && 'pointer-events-none opacity-50')}
               >
                 Next Module
                 <ArrowRight className="h-4 w-4 ml-2" />
               </Link>
             </Button>
          ) : (
            <Button onClick={handleNext} disabled={moduleSections.length === 0}>
                Next Section
                <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
