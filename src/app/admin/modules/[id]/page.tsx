
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getDocument } from '@/lib/services';
import type { TrainingModule } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, ArrowLeft } from 'lucide-react';
import { SectionsEditor } from '@/components/admin/sections-editor';
import { EnrolledLearners } from '@/components/admin/enrolled-learners';

export default function ManageModulePage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = params.id as string;
  const [module, setModule] = useState<TrainingModule | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchModule = async () => {
    if (!moduleId) return;
    setLoading(true);
    try {
      const fetchedModule = await getDocument<TrainingModule>('trainingModules', moduleId);
      setModule(fetchedModule);
    } catch (error) {
      console.error("Failed to fetch module:", error);
      // Optionally, show a toast message
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModule();
  }, [moduleId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  if (!module) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center p-8">
        <h1 className="text-2xl font-bold mb-4">Module not found</h1>
        <p className="text-muted-foreground mb-8">
          Sorry, we couldn't find the module you're looking for.
        </p>
        <Button asChild>
          <Link href="/admin">Back to Admin</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
       <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/admin">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Module</h1>
            <p className="text-muted-foreground">Editing content for: {module.title}</p>
          </div>
       </div>

      <Tabs defaultValue="content" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="content">Sections & Resources</TabsTrigger>
          <TabsTrigger value="learners">Enrolled Learners</TabsTrigger>
        </TabsList>
        
        <TabsContent value="content">
            <Card>
                <CardHeader>
                    <CardTitle>Module Content</CardTitle>
                    <CardDescription>
                        Add, edit, and reorder the sections and resources for this training module.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <SectionsEditor module={module} onModuleUpdated={fetchModule} />
                </CardContent>
            </Card>
        </TabsContent>
        
        <TabsContent value="learners">
            <Card>
                <CardHeader>
                    <CardTitle>Enrolled Learners</CardTitle>
                    <CardDescription>
                        View the progress of learners who have enrolled in this module.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EnrolledLearners module={module} />
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
