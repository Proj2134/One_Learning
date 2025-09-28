import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Quiz } from '@/lib/data';
import { HelpCircle, BookOpen } from 'lucide-react';
import Link from 'next/link';

type QuizCardProps = {
  quiz: Quiz;
};

export default function QuizCard({ quiz }: QuizCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle className="text-base font-semibold">{quiz.title}</CardTitle>
        <CardDescription className="text-sm flex items-center gap-2 pt-1">
          <BookOpen className="h-4 w-4" />
          <span>Related to: {quiz.relatedModule}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <HelpCircle className="h-4 w-4" />
          <span>{quiz.questions.length} Questions</span>
        </div>
        <Button size="sm" asChild>
          <Link href={`/quizzes/${quiz.id}`}>Start Quiz</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
