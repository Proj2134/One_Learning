
'use client';

import { useState } from 'react';
import type { TrainingModule, ModuleSection, Resource } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2, Loader2, GripVertical, Upload, Link } from 'lucide-react';
import { updateTrainingModule, uploadFile } from '@/lib/services';
import { useToast } from '@/hooks/use-toast';

type SectionsEditorProps = {
  module: TrainingModule;
  onModuleUpdated: () => void;
};

type ResourceInputMethod = 'link' | 'upload';

export function SectionsEditor({ module, onModuleUpdated }: SectionsEditorProps) {
  const [sections, setSections] = useState<ModuleSection[]>(module.sections || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resourceInputMethods, setResourceInputMethods] = useState<Record<string, ResourceInputMethod>>({});
   const [uploadingResources, setUploadingResources] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const handleAddSection = () => {
    const newSection: ModuleSection = {
      id: `section_${Date.now()}`,
      title: 'New Section',
      content: '',
      resources: [],
    };
    setSections([...sections, newSection]);
  };

  const handleRemoveSection = (sectionId: string) => {
    setSections(sections.filter(s => s.id !== sectionId));
  };

  const handleSectionChange = (sectionId: string, field: 'title' | 'content', value: string) => {
    setSections(sections.map(s => s.id === sectionId ? { ...s, [field]: value } : s));
  };

  const handleAddResource = (sectionId: string) => {
    const newResourceId = `resource_${Date.now()}`;
    const newResource: Resource = {
      id: newResourceId,
      title: 'New Resource',
      type: 'website',
      url: '',
    };
    setSections(sections.map(s => s.id === sectionId ? { ...s, resources: [...(s.resources || []), newResource] } : s));
    setResourceInputMethods(prev => ({...prev, [newResourceId]: 'link'}));
  };

  const handleRemoveResource = (sectionId: string, resourceId: string) => {
    setSections(
      sections.map(s =>
        s.id === sectionId ? { ...s, resources: s.resources.filter(r => r.id !== resourceId) } : s
      )
    );
     const newMethods = {...resourceInputMethods};
    delete newMethods[resourceId];
    setResourceInputMethods(newMethods);
  };

  const handleResourceChange = (sectionId: string, resourceId: string, field: keyof Omit<Resource, 'id'>, value: string) => {
    setSections(
      sections.map(s =>
        s.id === sectionId
          ? {
              ...s,
              resources: s.resources.map(r =>
                r.id === resourceId ? { ...r, [field]: value } : r
              ),
            }
          : s
      )
    );
  };
  
  const handleResourceFileChange = async (sectionId: string, resourceId: string, file: File) => {
    setUploadingResources(prev => ({ ...prev, [resourceId]: true }));
    try {
      const path = `resources/${module.id}/${sectionId}/${file.name}`;
      const downloadURL = await uploadFile(file, path);
      handleResourceChange(sectionId, resourceId, 'url', downloadURL);
      toast({ title: 'Success', description: 'File uploaded successfully.'});
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to upload file.', variant: 'destructive' });
    } finally {
      setUploadingResources(prev => ({ ...prev, [resourceId]: false }));
    }
  };


  const handleSaveChanges = async () => {
    setIsSubmitting(true);
    try {
      await updateTrainingModule(module.id, { sections });
      toast({ title: 'Success', description: 'Module content updated successfully.' });
      onModuleUpdated();
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to save changes.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {sections.map((section, sectionIndex) => (
          <Card key={section.id} className="bg-muted/30">
            <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
                <div className='flex items-center gap-2'>
                    <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                    <CardTitle className="text-lg">Section {sectionIndex + 1}</CardTitle>
                </div>
              <Button variant="ghost" size="icon" onClick={() => handleRemoveSection(section.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="grid gap-2">
                <Label htmlFor={`title-${section.id}`}>Section Title</Label>
                <Input
                  id={`title-${section.id}`}
                  value={section.title}
                  onChange={(e) => handleSectionChange(section.id, 'title', e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`content-${section.id}`}>Section Content</Label>
                <Textarea
                  id={`content-${section.id}`}
                  value={section.content}
                  onChange={(e) => handleSectionChange(section.id, 'content', e.target.value)}
                  placeholder="Write the main content for this section..."
                  rows={5}
                />
              </div>
              <div className="space-y-3">
                <Label>Resources</Label>
                {(section.resources || []).map((resource) => {
                  const inputMethod = resourceInputMethods[resource.id] || 'link';
                  const isUploading = uploadingResources[resource.id];
                  
                  return (
                    <div key={resource.id} className="p-3 border rounded-lg bg-background space-y-4">
                      <div className="flex justify-between items-center">
                        <p className="font-medium text-sm">Edit Resource</p>
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveResource(section.id, resource.id)}>
                          <Trash2 className="h-4 w-4 mr-2" /> Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="grid gap-1">
                          <Label htmlFor={`res-title-${resource.id}`} className='text-xs'>Title</Label>
                          <Input
                            id={`res-title-${resource.id}`}
                            value={resource.title}
                            onChange={(e) => handleResourceChange(section.id, resource.id, 'title', e.target.value)}
                          />
                        </div>
                        <div className="grid gap-1">
                          <Label htmlFor={`res-type-${resource.id}`} className='text-xs'>Type</Label>
                          <Select
                            value={resource.type}
                            onValueChange={(value: Resource['type']) => handleResourceChange(section.id, resource.id, 'type', value)}
                          >
                            <SelectTrigger id={`res-type-${resource.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="website">Website</SelectItem>
                              <SelectItem value="video">Video</SelectItem>
                              <SelectItem value="document">Document</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      {resource.type !== 'website' && (
                        <RadioGroup
                          defaultValue={inputMethod}
                          onValueChange={(value: ResourceInputMethod) => setResourceInputMethods(prev => ({...prev, [resource.id]: value}))}
                          className="flex items-center gap-4"
                        >
                           <Label className="text-sm font-medium">Input Method:</Label>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="link" id={`link-${resource.id}`} />
                            <Label htmlFor={`link-${resource.id}`} className="font-normal">Link</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="upload" id={`upload-${resource.id}`} />
                            <Label htmlFor={`upload-${resource.id}`} className="font-normal">Upload</Label>
                          </div>
                        </RadioGroup>
                      )}

                      <div className="grid gap-1">
                        <Label htmlFor={`res-url-${resource.id}`} className='text-xs'>
                          {inputMethod === 'upload' ? `Upload ${resource.type}` : 'URL'}
                        </Label>
                        {inputMethod === 'upload' && resource.type !== 'website' ? (
                          <div className='flex items-center gap-2'>
                            <Input
                              id={`res-url-${resource.id}`}
                              type="file"
                              disabled={isUploading}
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  handleResourceFileChange(section.id, resource.id, e.target.files[0]);
                                }
                              }}
                            />
                            {isUploading && <Loader2 className="h-4 w-4 animate-spin" />}
                          </div>
                        ) : (
                          <Input
                            id={`res-url-${resource.id}`}
                            value={resource.url}
                            placeholder="https://..."
                            onChange={(e) => handleResourceChange(section.id, resource.id, 'url', e.target.value)}
                          />
                        )}
                        {resource.url && inputMethod === 'upload' && <p className="text-xs text-muted-foreground mt-1">File uploaded: <a href={resource.url} target="_blank" rel="noopener noreferrer" className="underline">{resource.url.split('/').pop()?.split('?')[0]}</a></p>}
                      </div>
                    </div>
                  );
                })}
                <Button variant="outline" size="sm" onClick={() => handleAddResource(section.id)}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Resource
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Button variant="outline" onClick={handleAddSection}>
        <PlusCircle className="mr-2 h-4 w-4" /> Add Section
      </Button>
      <div className="flex justify-end pt-6 mt-6 border-t">
        <Button onClick={handleSaveChanges} disabled={isSubmitting || Object.values(uploadingResources).some(Boolean)}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Content Changes
        </Button>
      </div>
    </div>
  );
}
