
'use client';

import { useState, useEffect } from 'react';
import type { KnowledgeArticle } from '@/lib/data';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateKnowledgeArticle } from '@/lib/services';
import Link from 'next/link';

type EditArticleDialogProps = {
  article: KnowledgeArticle;
  onOpenChange: (isOpen: boolean) => void;
  onArticleUpdated: () => void;
};

export function EditArticleDialog({ article, onOpenChange, onArticleUpdated }: EditArticleDialogProps) {
  const [formData, setFormData] = useState<Partial<KnowledgeArticle>>(article);
  const [newDocument, setNewDocument] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setFormData(article);
    setNewDocument(null);
  }, [article]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setNewDocument(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const { id, lastUpdated, ...updateData } = formData;

    try {
      await updateKnowledgeArticle(article.id, updateData, newDocument ?? undefined);
      toast({ title: 'Success', description: 'Article updated successfully.' });
      onArticleUpdated();
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to update article.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={!!article} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Article: {article.title}</DialogTitle>
            <DialogDescription>
              Make changes to your knowledge base article here.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" value={formData.title} onChange={handleInputChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Input id="category" name="category" value={formData.category} onChange={handleInputChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="content">Content</Label>
              <Textarea id="content" name="content" value={formData.content} onChange={handleInputChange} rows={5} required />
            </div>
             
            {formData.documentUrl && !newDocument && (
                <div className="grid gap-2">
                    <Label>Current Document</Label>
                    <Button asChild variant="outline" size="sm" className="justify-start">
                      <Link href={formData.documentUrl} target="_blank">
                        <Download className="mr-2 h-4 w-4" />
                        Download Current Document
                      </Link>
                    </Button>
                </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="documentUrl">Upload New Document (Optional)</Label>
              <Input id="documentUrl" name="documentUrl" type="file" onChange={handleFileChange} />
              {newDocument && <p className="text-sm text-muted-foreground">New file selected: {newDocument.name}</p>}
              <p className="text-xs text-muted-foreground">Uploading a new file will replace the old one.</p>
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
