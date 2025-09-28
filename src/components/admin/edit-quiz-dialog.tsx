
'use client';

import { useState, useEffect } from 'react';
import type { Quiz, QuizQuestion, TrainingModule } from '@/lib/data';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateQuiz } from '@/lib/services';

type EditQuizDialogProps = {
  quiz: Quiz;
  modules: TrainingModule[];
  onOpenChange: (isOpen: boolean) => void;
  onQuizUpdated: () => void;
};

export function EditQuizDialog({ quiz, modules, onOpenChange, onQuizUpdated }: EditQuizDialogProps) {
  const [formData, setFormData] = useState<Partial<Quiz>>(quiz);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setFormData(quiz);
  }, [quiz]);

  const handleInputChange = (field: 'title' | 'relatedModule', value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleQuestionChange = (qIndex: number, field: 'questionText' | 'correctAnswer', value: string) => {
    const newQuestions = [...(formData.questions || [])];
    newQuestions[qIndex] = { ...newQuestions[qIndex], [field]: value };
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  const handleOptionChange = (qIndex: number, oIndex: number, value: string) => {
    const newQuestions = [...(formData.questions || [])];
    const newOptions = [...newQuestions[qIndex].options];
    newOptions[oIndex] = value;
    newQuestions[qIndex] = { ...newQuestions[qIndex], options: newOptions };
    setFormData(prev => ({ ...prev, questions: newQuestions }));
  };

  const addQuestion = () => {
    const newQuestion: QuizQuestion = {
      id: `q_${Date.now()}`,
      questionText: '',
      options: ['', '', '', ''],
      correctAnswer: '',
    };
    setFormData(prev => ({ ...prev, questions: [...(prev.questions || []), newQuestion] }));
  };

  const removeQuestion = (qIndex: number) => {
    setFormData(prev => ({ ...prev, questions: prev.questions?.filter((_, i) => i !== qIndex) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const { id, ...updateData } = formData;

    try {
      await updateQuiz(quiz.id, updateData);
      toast({ title: 'Success', description: 'Quiz updated successfully.' });
      onQuizUpdated();
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to update quiz.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={!!quiz} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Quiz: {quiz.title}</DialogTitle>
            <DialogDescription>
              Make changes to your quiz here. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-4">
             <div className="grid gap-2">
                <Label htmlFor="title">Quiz Title</Label>
                <Input id="title" name="title" value={formData.title} onChange={(e) => handleInputChange('title', e.target.value)} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="relatedModule">Related Module</Label>
                 <Select name="relatedModule" value={formData.relatedModule} onValueChange={(val) => handleInputChange('relatedModule', val)} required>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {modules.map(module => <SelectItem key={module.id} value={module.title}>{module.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
              </div>

            <div>
                <h3 className="text-lg font-medium mb-4">Questions</h3>
                <div className="space-y-6">
                {(formData.questions || []).map((q, qIndex) => (
                    <Card key={q.id || qIndex} className="p-4 bg-muted/50">
                        <div className="flex justify-between items-center mb-4">
                        <Label className="text-base">Question {qIndex + 1}</Label>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeQuestion(qIndex)} disabled={(formData.questions?.length || 0) <= 1}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                        <div className="grid gap-4">
                        <Textarea placeholder="Enter the question text..." value={q.questionText} onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)} required />
                        <div className="grid grid-cols-2 gap-4">
                            {q.options.map((opt, oIndex) => <Input key={oIndex} placeholder={`Option ${oIndex + 1}`} value={opt} onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)} required />)}
                        </div>
                        <Select value={q.correctAnswer} onValueChange={(value) => handleQuestionChange(qIndex, 'correctAnswer', value)} required>
                            <SelectTrigger><SelectValue placeholder="Select correct answer" /></SelectTrigger>
                            <SelectContent>
                            {q.options.map((opt, oIndex) => opt && <SelectItem key={oIndex} value={opt}>{opt}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        </div>
                    </Card>
                ))}
                </div>
                <Button type="button" variant="outline" onClick={addQuestion} className="mt-6"><PlusCircle className="mr-2 h-4 w-4" /> Add Question</Button>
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
