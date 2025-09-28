
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateTrainingModule } from '@/lib/services';
import type { TrainingModule } from '@/lib/data';
import Image from 'next/image';

type EditModuleDialogProps = {
  module: TrainingModule;
  onOpenChange: (isOpen: boolean) => void;
  onModuleUpdated: () => void;
};

export function EditModuleDialog({ module, onOpenChange, onModuleUpdated }: EditModuleDialogProps) {
  const [formData, setFormData] = useState<Partial<TrainingModule>>(module);
  const [newThumbnail, setNewThumbnail] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setFormData(module);
  }, [module]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'lessons' ? parseInt(value, 10) : value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewThumbnail(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const { id, enrolled, ...updateData } = formData;

    try {
      await updateTrainingModule(module.id, updateData, newThumbnail ?? undefined);
      toast({ title: 'Success', description: 'Module updated successfully.' });
      onModuleUpdated();
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to update module.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={!!module} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Module: {module.title}</DialogTitle>
            <DialogDescription>
              Make changes to your training module here. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" value={formData.title} onChange={handleInputChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" value={formData.description} onChange={handleInputChange} required />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" value={formData.category} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="duration">Duration</Label>
                <Input id="duration" name="duration" value={formData.duration} onChange={handleInputChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lessons">Lessons</Label>
                <Input id="lessons" name="lessons" type="number" value={formData.lessons} onChange={handleInputChange} required />
              </div>
            </div>
             <div className="grid gap-2">
                <Label>Current Thumbnail</Label>
                <div className="w-full h-32 relative rounded-md overflow-hidden border">
                   <Image src={newThumbnail ? URL.createObjectURL(newThumbnail) : module.thumbnailUrl} alt="Thumbnail" fill className="object-cover" />
                </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="thumbnailUrl">Upload New Thumbnail (Optional)</Label>
              <Input id="thumbnailUrl" name="thumbnailUrl" type="file" onChange={handleFileChange} accept="image/*" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
