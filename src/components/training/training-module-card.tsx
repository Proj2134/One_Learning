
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
import { Button } from '@/components/ui/button';
import type { TrainingModule } from '@/lib/data';
import { Users, BookOpen, Clock } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '../ui/skeleton';

type TrainingModuleCardProps = {
  module: TrainingModule;
};

export default function TrainingModuleCard({ module }: TrainingModuleCardProps) {

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-shadow duration-300 ease-in-out hover:shadow-xl">
      <CardHeader className="p-0">
        <div className="relative aspect-video">
          {module.thumbnailUrl ? (
            <Image
              src={module.thumbnailUrl}
              alt={module.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted"></div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <Badge variant="secondary" className="mb-2 capitalize">
          {module.category}
        </Badge>
        <CardTitle className="text-lg font-semibold mb-2 leading-tight">
          {module.title}
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground line-clamp-3">
          {module.description}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex flex-col items-start gap-4">
        <div className="w-full flex justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5" title="Duration">
            <Clock className="h-4 w-4" />
            <span>{module.duration}</span>
          </div>
          <div className="flex items-center gap-1.5" title="Lessons">
            <BookOpen className="h-4 w-4" />
            <span>{module.lessons} lessons</span>
          </div>
          <div className="flex items-center gap-1.5" title="Enrolled">
            <Users className="h-4 w-4" />
            <span>{module.enrolled}</span>
          </div>
        </div>
        <Button className="w-full" asChild>
          <Link href={`/training/${module.id}`}>Start Module</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function TrainingModuleCardSkeleton() {
  return (
    <Card className="flex flex-col h-full overflow-hidden">
      <CardHeader className="p-0">
        <Skeleton className="relative aspect-video w-full" />
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <Skeleton className="h-5 w-20 mb-2" />
        <Skeleton className="h-6 w-full mb-2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5 mt-1" />
      </CardContent>
      <CardFooter className="p-4 pt-0 flex flex-col items-start gap-4">
        <div className="w-full flex justify-between text-sm">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-12" />
        </div>
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  );
}
