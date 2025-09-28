
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getDocument } from '@/lib/services';
import type { Quiz } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function QuizPage() {
  const params = useParams();
  const quizId = params.id as string;
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (quizId) {
      const fetchQuiz = async () => {
        setLoading(true);
        const fetchedQuiz = await getDocument<Quiz>('quizzes', quizId);
        setQuiz(fetchedQuiz);
        setLoading(false);
      };
      fetchQuiz();
    }
  }, [quizId]);
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <h1 className="text-2xl font-bold mb-4">Quiz not found</h1>
        <p className="text-muted-foreground mb-8">
          Sorry, we couldn't find the quiz you're looking for.
        </p>
        <Button asChild>
          <Link href="/quizzes">Back to Quizzes</Link>
        </Button>
      </div>
    );
  }

  const handleAnswerSelect = (value: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: value,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  const score = quiz.questions.reduce((total, question, index) => {
    return selectedAnswers[index] === question.correctAnswer ? total + 1 : total;
  }, 0);
  const scorePercentage = (score / quiz.questions.length) * 100;

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  if (isSubmitted) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Quiz Results: {quiz.title}</CardTitle>
            <CardDescription>You scored {score} out of {quiz.questions.length}</CardDescription>
            <Progress value={scorePercentage} className="w-full mt-4" />
             <p className="text-xl font-bold mt-2">{scorePercentage.toFixed(0)}%</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {quiz.questions.map((question, index) => {
              const userAnswer = selectedAnswers[index];
              const isCorrect = userAnswer === question.correctAnswer;
              return (
                <div key={question.id}>
                  <div className="flex items-start gap-4">
                    {isCorrect ? <CheckCircle className="h-5 w-5 text-green-500 mt-1" /> : <XCircle className="h-5 w-5 text-destructive mt-1" />}
                    <div>
                      <p className="font-medium">{index + 1}. {question.questionText}</p>
                      <p className={`text-sm ${isCorrect ? 'text-muted-foreground' : 'text-destructive'}`}>
                        Your answer: {userAnswer || 'Not answered'}
                      </p>
                      {!isCorrect && (
                         <p className="text-sm text-green-600">
                           Correct answer: {question.correctAnswer}
                         </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button asChild>
                <Link href="/quizzes">Back to Quizzes</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>{quiz.title}</CardTitle>
          <CardDescription>
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </CardDescription>
          <Progress value={progress} className="w-full mt-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-lg font-semibold">{currentQuestion.questionText}</p>
          <RadioGroup
            value={selectedAnswers[currentQuestionIndex]}
            onValueChange={handleAnswerSelect}
            className="space-y-2"
          >
            {currentQuestion.options.map(option => (
              <div key={option} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`${currentQuestion.id}-${option}`} />
                <Label htmlFor={`${currentQuestion.id}-${option}`} className="font-normal">{option}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={handleBack} disabled={currentQuestionIndex === 0}>
            Back
          </Button>
          {currentQuestionIndex < quiz.questions.length - 1 ? (
            <Button onClick={handleNext}>Next</Button>
          ) : (
            <Button onClick={handleSubmit} disabled={Object.keys(selectedAnswers).length !== quiz.questions.length}>
              Submit
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
