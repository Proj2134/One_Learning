
'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TrainingModule, Quiz, QuizQuestion, KnowledgeArticle, Employee } from '@/lib/data';
import { PlusCircle, Trash2, Edit, Loader2, Settings, Search, Upload, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
    addTrainingModule, getTrainingModules, deleteTrainingModule,
    getQuizzes, addQuiz, deleteQuiz,
    getKnowledgeArticles, addKnowledgeArticle, deleteKnowledgeArticle,
    getEmployees
} from '@/lib/services';
import Image from 'next/image';
import { EditModuleDialog } from '@/components/admin/edit-module-dialog';
import { EditQuizDialog } from '@/components/admin/edit-quiz-dialog';
import { EditArticleDialog } from '@/components/admin/edit-article-dialog';
import EmployeeCard from '@/components/employees/employee-card';
import { AddEmployeeDialog } from '@/components/admin/add-employee-dialog';


export default function AdminPage() {
  // Shared state
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("modules");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Module state
  const [trainingModules, setTrainingModules] = useState<TrainingModule[]>([]);
  const [loadingModules, setLoadingModules] = useState(true);
  const [moduleThumbnail, setModuleThumbnail] = useState<File | null>(null);
  const moduleFormRef = useRef<HTMLFormElement>(null);
  const [moduleToDelete, setModuleToDelete] = useState<TrainingModule | null>(null);
  const [editingModule, setEditingModule] = useState<TrainingModule | null>(null);

  // Quiz state
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [quizQuestions, setQuizQuestions] = useState<Omit<QuizQuestion, 'id'>[]>([{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }]);
  const quizFormRef = useRef<HTMLFormElement>(null);
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);

  // Knowledge base state
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [articleDocument, setArticleDocument] = useState<File | null>(null);
  const articleFormRef = useRef<HTMLFormElement>(null);
  const [articleToDelete, setArticleToDelete] = useState<KnowledgeArticle | null>(null);
  const [editingArticle, setEditingArticle] = useState<KnowledgeArticle | null>(null);

  // Employee state
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');
  const [employeeDepartment, setEmployeeDepartment] = useState('all');
  const [isAddEmployeeDialogOpen, setIsAddEmployeeDialogOpen] = useState(false);

  // Data fetching
  const fetchModules = async () => {
    setLoadingModules(true);
    try {
      setTrainingModules(await getTrainingModules());
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to fetch training modules.", variant: "destructive" });
    } finally {
      setLoadingModules(false);
    }
  };

  const fetchQuizzes = async () => {
    setLoadingQuizzes(true);
    try {
      setQuizzes(await getQuizzes());
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to fetch quizzes.", variant: "destructive" });
    } finally {
      setLoadingQuizzes(false);
    }
  };

  const fetchArticles = async () => {
    setLoadingArticles(true);
    try {
      setArticles(await getKnowledgeArticles());
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to fetch articles.", variant: "destructive" });
    } finally {
      setLoadingArticles(false);
    }
  };

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    try {
      const fetchedEmployees = await getEmployees();
      setEmployees(fetchedEmployees);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
      toast({ title: "Error", description: "Failed to fetch employees.", variant: "destructive" });
    } finally {
      setLoadingEmployees(false);
    }
  };
  
  useEffect(() => {
    if (activeTab === "modules") fetchModules();
    if (activeTab === "quizzes") { fetchModules(); fetchQuizzes(); } // Need modules for dropdown
    if (activeTab === "knowledge") fetchArticles();
    if (activeTab === "employees") fetchEmployees();
  }, [activeTab]);


  // Event Handlers (Modules)
  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setModuleThumbnail(e.target.files[0]);
  };

  const handleCreateModule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (!moduleThumbnail) {
      toast({ title: "Error", description: "Please upload a module thumbnail.", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const moduleData = {
        title: formData.get('module-title') as string,
        description: formData.get('module-description') as string,
        category: formData.get('module-category') as string,
        duration: formData.get('module-duration') as string,
        lessons: parseInt(formData.get('module-lessons') as string, 10),
      };
      await addTrainingModule(moduleData, moduleThumbnail);
      toast({ title: "Success", description: "Training module created." });
      moduleFormRef.current?.reset();
      setModuleThumbnail(null);
      await fetchModules();
    } catch (error: any) {
      toast({ title: "Error", description: "Failed to create module.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteModule = async () => {
    if (!moduleToDelete) return;
    setIsSubmitting(true);
    try {
      await deleteTrainingModule(moduleToDelete.id);
      toast({ title: "Success", description: `"${moduleToDelete.title}" deleted.` });
      setModuleToDelete(null);
      await fetchModules();
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete module.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Event Handlers (Quizzes)
  const handleQuestionChange = (index: number, field: 'questionText' | 'correctAnswer', value: string) => {
    const newQuestions = [...quizQuestions];
    newQuestions[index][field] = value;
    setQuizQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex: number, oIndex: number, value: string) => {
    const newQuestions = [...quizQuestions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuizQuestions(newQuestions);
  };

  const addQuestion = () => setQuizQuestions([...quizQuestions, { questionText: '', options: ['', '', '', ''], correctAnswer: '' }]);
  const removeQuestion = (index: number) => setQuizQuestions(quizQuestions.filter((_, i) => i !== index));

  const handleCreateQuiz = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const quizData = {
      title: formData.get('quiz-title') as string,
      relatedModule: formData.get('related-module') as string,
      questions: quizQuestions.map(q => ({...q, id: `q_${Date.now()}_${Math.random()}`})),
    };

    try {
      await addQuiz(quizData);
      toast({ title: "Success", description: "Quiz created successfully." });
      quizFormRef.current?.reset();
      setQuizQuestions([{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }]);
      await fetchQuizzes();
    } catch (error) {
      toast({ title: "Error", description: "Failed to create quiz.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!quizToDelete) return;
    setIsSubmitting(true);
    try {
        await deleteQuiz(quizToDelete.id);
        toast({ title: "Success", description: `Quiz "${quizToDelete.title}" deleted.` });
        setQuizToDelete(null);
        await fetchQuizzes();
    } catch (error) {
        toast({ title: "Error", description: "Failed to delete quiz.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  // Event Handlers (Articles)
  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setArticleDocument(e.target.files[0]);
  };
  
  const handleCreateArticle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const articleData = {
        title: formData.get('article-title') as string,
        category: formData.get('article-category') as string,
        content: formData.get('article-content') as string,
    };

    try {
        await addKnowledgeArticle(articleData, articleDocument ?? undefined);
        toast({ title: "Success", description: "Article created successfully." });
        articleFormRef.current?.reset();
        setArticleDocument(null);
        await fetchArticles();
    } catch (error) {
        toast({ title: "Error", description: "Failed to create article.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleDeleteArticle = async () => {
    if (!articleToDelete) return;
    setIsSubmitting(true);
    try {
        await deleteKnowledgeArticle(articleToDelete.id);
        toast({ title: "Success", description: `Article "${articleToDelete.title}" deleted.` });
        setArticleToDelete(null);
        await fetchArticles();
    } catch (error) {
        toast({ title: "Error", description: "Failed to delete article.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  // Employee data
  const employeeDepartments = useMemo(() => {
    const allDepartments = employees.map(employee => employee.department);
    return ['all', ...Array.from(new Set(allDepartments))];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter(employee => {
      const matchesSearch =
        employee.name.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
        employee.jobTitle.toLowerCase().includes(employeeSearchTerm.toLowerCase());
      const matchesDepartment =
        employeeDepartment === 'all' || employee.department === employeeDepartment;
      return matchesSearch && matchesDepartment;
    });
  }, [employees, employeeSearchTerm, employeeDepartment]);
  
  const handleExportData = () => {
    if (filteredEmployees.length === 0) {
      toast({ title: "No Data", description: "There is no employee data to export.", variant: 'destructive' });
      return;
    }

    const csvHeader = "ID,Name,Job Title,Department,Avatar ID\n";
    const csvRows = filteredEmployees.map(emp => 
        [emp.id, `"${emp.name}"`, `"${emp.jobTitle}"`, emp.department, emp.avatarId].join(',')
    ).join('\n');
    
    const csvContent = csvHeader + csvRows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'employees_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: "Success", description: "Employee data has been exported to CSV." });
  };


  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Admin Panel</h1>
        <p className="text-muted-foreground">
          Manage your application content from one place.
        </p>
      </div>

      <Tabs defaultValue="modules" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="modules">Training Modules</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
        </TabsList>

        {/* Training Modules Tab */}
        <TabsContent value="modules" className="space-y-6">
          <Card>
            <form ref={moduleFormRef} onSubmit={handleCreateModule}>
              <CardHeader>
                <CardTitle>Create New Training Module</CardTitle>
                <CardDescription>Add a new training module to the platform.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="module-title">Title</Label>
                  <Input name="module-title" id="module-title" placeholder="e.g., Advanced Sales Techniques" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="module-description">Description</Label>
                  <Textarea name="module-description" id="module-description" placeholder="Describe the module..." required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <div className="grid gap-2">
                      <Label htmlFor="module-category">Category</Label>
                      <Input name="module-category" id="module-category" placeholder="e.g., Sales" required />
                  </div>
                   <div className="grid gap-2">
                      <Label htmlFor="module-duration">Duration</Label>
                      <Input name="module-duration" id="module-duration" placeholder="e.g., 4h 30m" required />
                  </div>
                   <div className="grid gap-2">
                      <Label htmlFor="module-lessons">Lessons</Label>
                      <Input name="module-lessons" id="module-lessons" type="number" placeholder="e.g., 12" required />
                  </div>
                </div>
                 <div className="grid gap-2">
                  <Label htmlFor="module-thumbnail">Thumbnail</Label>
                  <Input id="module-thumbnail" name="module-thumbnail" type="file" onChange={handleThumbnailChange} accept="image/*" required/>
                  {moduleThumbnail && <p className="text-sm text-muted-foreground">Selected: {moduleThumbnail.name}</p>}
                </div>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Module
                </Button>
              </CardContent>
            </form>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Existing Modules</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingModules ? <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div> :
               trainingModules.length > 0 ? (
                <div className="space-y-4">
                  {trainingModules.map((module) => (
                    <div key={module.id} className="flex items-center justify-between p-3 rounded-md border">
                       <div className="flex items-center gap-4">
                        <Image src={module.thumbnailUrl} alt={module.title} width={64} height={48} className="object-cover rounded-md" />
                        <div>
                          <p className="font-semibold">{module.title}</p>
                          <p className="text-sm text-muted-foreground">{module.category}</p>
                        </div>
                       </div>
                       <div className="flex items-center gap-2">
                         <Button variant="outline" size="sm" asChild><Link href={`/admin/modules/${module.id}`}><Settings className="mr-2 h-4 w-4" /> Manage</Link></Button>
                         <Button variant="outline" size="icon" onClick={() => setEditingModule(module)}><Edit className="h-4 w-4" /></Button>
                         <AlertDialog onOpenChange={(open) => !open && setModuleToDelete(null)}>
                          <AlertDialogTrigger asChild><Button variant="destructive" size="icon" onClick={() => setModuleToDelete(module)}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                           <AlertDialogContent>
                             <AlertDialogHeader><AlertDialogTitle>Delete "{moduleToDelete?.title}"?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                             <AlertDialogFooter>
                               <AlertDialogCancel>Cancel</AlertDialogCancel>
                               <AlertDialogAction onClick={handleDeleteModule} disabled={isSubmitting}>{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete</AlertDialogAction>
                             </AlertDialogFooter>
                           </AlertDialogContent>
                         </AlertDialog>
                       </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-center text-muted-foreground py-8">No modules found.</p>}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quizzes Tab */}
        <TabsContent value="quizzes" className="space-y-6">
          <Card>
            <form ref={quizFormRef} onSubmit={handleCreateQuiz}>
              <CardHeader>
                <CardTitle>Create New Quiz</CardTitle>
                <CardDescription>Build a new quiz and associate it with a training module.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-2">
                  <Label htmlFor="quiz-title">Quiz Title</Label>
                  <Input name="quiz-title" id="quiz-title" placeholder="e.g., Sales Funnel Mastery" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="related-module">Related Module</Label>
                  <Select name="related-module" required>
                    <SelectTrigger><SelectValue placeholder="Select a module" /></SelectTrigger>
                    <SelectContent>
                      {trainingModules.map(module => <SelectItem key={module.id} value={module.title}>{module.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-4">Questions</h3>
                  <div className="space-y-6">
                    {quizQuestions.map((q, qIndex) => (
                      <Card key={qIndex} className="p-4 bg-muted/50">
                         <div className="flex justify-between items-center mb-4">
                           <Label className="text-base">Question {qIndex + 1}</Label>
                           <Button type="button" variant="ghost" size="icon" onClick={() => removeQuestion(qIndex)} disabled={quizQuestions.length <= 1}><Trash2 className="h-4 w-4" /></Button>
                         </div>
                        <div className="grid gap-4">
                          <Textarea placeholder="Enter the question text..." value={q.questionText} onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)} required />
                          <div className="grid grid-cols-2 gap-4">
                            {q.options.map((opt, oIndex) => <Input key={oIndex} placeholder={`Option ${oIndex + 1}`} value={opt} onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)} required />)}
                          </div>
                          <Select value={q.correctAnswer} onValueChange={(value) => handleQuestionChange(qIndex, 'correctAnswer', value)} required>
                            <SelectTrigger><SelectValue placeholder="Select correct answer" /></SelectTrigger>
                            <SelectContent>
                              {q.options.map((opt, oIndex) => opt && <SelectItem key={oIndex} value={opt}>{`Option ${oIndex + 1}`}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </Card>
                    ))}
                  </div>
                  <Button type="button" variant="outline" onClick={addQuestion} className="mt-6"><PlusCircle className="mr-2 h-4 w-4" /> Add Question</Button>
                </div>
                <Button type="submit" disabled={isSubmitting}>{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create Quiz</Button>
              </CardContent>
            </form>
          </Card>
           <Card>
            <CardHeader><CardTitle>Existing Quizzes</CardTitle></CardHeader>
            <CardContent>
              {loadingQuizzes ? <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div> :
               quizzes.length > 0 ? (
                <div className="space-y-4">
                  {quizzes.map((quiz) => (
                    <div key={quiz.id} className="flex items-center justify-between p-3 rounded-md border">
                        <div>
                          <p className="font-semibold">{quiz.title}</p>
                          <p className="text-sm text-muted-foreground">Related to: {quiz.relatedModule}</p>
                        </div>
                       <div className="flex items-center gap-2">
                         <Button variant="outline" size="icon" onClick={() => setEditingQuiz(quiz)}><Edit className="h-4 w-4" /></Button>
                         <AlertDialog onOpenChange={(open) => !open && setQuizToDelete(null)}>
                           <AlertDialogTrigger asChild><Button variant="destructive" size="icon" onClick={() => setQuizToDelete(quiz)}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                           <AlertDialogContent>
                             <AlertDialogHeader><AlertDialogTitle>Delete "{quizToDelete?.title}"?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                             <AlertDialogFooter>
                               <AlertDialogCancel>Cancel</AlertDialogCancel>
                               <AlertDialogAction onClick={handleDeleteQuiz} disabled={isSubmitting}>{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete</AlertDialogAction>
                             </AlertDialogFooter>
                           </AlertDialogContent>
                         </AlertDialog>
                       </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-center text-muted-foreground py-8">No quizzes found.</p>}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knowledge Base Tab */}
        <TabsContent value="knowledge" className="space-y-6">
          <Card>
            <form ref={articleFormRef} onSubmit={handleCreateArticle}>
              <CardHeader>
                <CardTitle>Add Knowledge Base Article</CardTitle>
                <CardDescription>Upload new SOPs, scripts, or process documents.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="article-title">Title</Label>
                  <Input id="article-title" name="article-title" placeholder="e.g., Standard Operating Procedure for Ticket Escalation" required/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="article-category">Category</Label>
                  <Input id="article-category" name="article-category" placeholder="e.g., SOP, Script, Process" required/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="article-content">Content</Label>
                  <Textarea id="article-content" name="article-content" placeholder="Write the article content here or a summary if uploading a document." rows={4} required/>
                </div>
                 <div className="grid gap-2">
                  <Label htmlFor="article-document">Upload Document (Optional)</Label>
                  <Input id="article-document" name="article-document" type="file" onChange={handleDocumentChange}/>
                  {articleDocument && <p className="text-sm text-muted-foreground">Selected: {articleDocument.name}</p>}
                </div>
                <Button type="submit" disabled={isSubmitting}>{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Add Article</Button>
              </CardContent>
            </form>
          </Card>
          <Card>
            <CardHeader><CardTitle>Existing Articles</CardTitle></CardHeader>
            <CardContent>
              {loadingArticles ? <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div> :
               articles.length > 0 ? (
                <div className="space-y-4">
                  {articles.map((article) => (
                    <div key={article.id} className="flex items-center justify-between p-3 rounded-md border">
                        <div>
                          <p className="font-semibold">{article.title}</p>
                          <p className="text-sm text-muted-foreground">Category: {article.category}</p>
                        </div>
                       <div className="flex items-center gap-2">
                         <Button variant="outline" size="icon" onClick={() => setEditingArticle(article)}><Edit className="h-4 w-4" /></Button>
                         <AlertDialog onOpenChange={(open) => !open && setArticleToDelete(null)}>
                          <AlertDialogTrigger asChild><Button variant="destructive" size="icon" onClick={() => setArticleToDelete(article)}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                           <AlertDialogContent>
                             <AlertDialogHeader><AlertDialogTitle>Delete "{articleToDelete?.title}"?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                             <AlertDialogFooter>
                               <AlertDialogCancel>Cancel</AlertDialogCancel>
                               <AlertDialogAction onClick={handleDeleteArticle} disabled={isSubmitting}>{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete</AlertDialogAction>
                             </AlertDialogFooter>
                           </AlertDialogContent>
                         </AlertDialog>
                       </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-center text-muted-foreground py-8">No articles found.</p>}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employees Tab */}
        <TabsContent value="employees" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Employee Management</CardTitle>
              <CardDescription>View and manage employee profiles and training data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-grow">
                        <Search className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search employees..."
                            className="pl-8 w-full"
                            value={employeeSearchTerm}
                            onChange={e => setEmployeeSearchTerm(e.target.value)}
                        />
                        </div>
                        <Select value={employeeDepartment} onValueChange={setEmployeeDepartment}>
                        <SelectTrigger className="w-full md:w-[180px]">
                            <SelectValue placeholder="Filter by department" />
                        </SelectTrigger>
                        <SelectContent>
                            {employeeDepartments.map(dep => (
                            <SelectItem key={dep} value={dep} className="capitalize">
                                {dep === 'all' ? 'All Departments' : dep}
                            </SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                    </div>
                    <div className="flex gap-2 items-start">
                        <Button variant="outline" onClick={handleExportData}>
                          <Upload className="mr-2 h-4 w-4" />
                          Export Data
                        </Button>
                        <Button onClick={() => setIsAddEmployeeDialogOpen(true)}>
                          <UserPlus className="mr-2 h-4 w-4" />
                          Add Employee
                        </Button>
                    </div>
                </div>

                {loadingEmployees ? (
                    <div className="flex justify-center items-center h-48">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : filteredEmployees.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {filteredEmployees.map(employee => (
                        <EmployeeCard key={employee.id} employee={employee} />
                    ))}
                    </div>
                ) : (
                    <div className="text-center py-16 text-muted-foreground">
                    <Search className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-medium text-foreground">
                        No Employees Found
                    </h3>
                    <p className="mt-2 text-sm">
                        Try adjusting your search or filter to find what you're looking for.
                    </p>
                    </div>
                )}

            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs for Editing & Adding */}
      {editingModule && <EditModuleDialog module={editingModule} onOpenChange={(isOpen) => !isOpen && setEditingModule(null)} onModuleUpdated={() => { setEditingModule(null); fetchModules(); }} />}
      {editingQuiz && <EditQuizDialog quiz={editingQuiz} modules={trainingModules} onOpenChange={(isOpen) => !isOpen && setEditingQuiz(null)} onQuizUpdated={() => { setEditingQuiz(null); fetchQuizzes(); }} />}
      {editingArticle && <EditArticleDialog article={editingArticle} onOpenChange={(isOpen) => !isOpen && setEditingArticle(null)} onArticleUpdated={() => { setEditingArticle(null); fetchArticles(); }} />}
      <AddEmployeeDialog isOpen={isAddEmployeeDialogOpen} onOpenChange={setIsAddEmployeeDialogOpen} onEmployeeAdded={fetchEmployees} />
    </div>
  );
}
