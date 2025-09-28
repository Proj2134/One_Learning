
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { BookCheck, BookCopy, Users, HelpCircle, Loader2 } from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { getTrainingModules, getQuizzes, getEmployees } from '@/lib/services';
import type { TrainingModule, Quiz, Employee } from '@/lib/data';
import TrainingModuleCard from '@/components/training/training-module-card';
import QuizCard from '@/components/quizzes/quiz-card';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ modules: TrainingModule[], quizzes: Quiz[], employees: Employee[] } | null>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUser(user);
        Promise.all([getTrainingModules(), getQuizzes(), getEmployees()]).then(([modules, quizzes, employees]) => {
            setData({ modules, quizzes, employees });
            setLoading(false);
        });
      } else {
        router.replace('/login');
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (loading || !user || !data) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Modules',
      value: data.modules.length.toString(),
      icon: BookCopy,
      description: 'Number of available training modules.',
    },
    {
      title: 'Total Quizzes',
      value: data.quizzes.length.toString(),
      icon: HelpCircle,
      description: 'Number of available quizzes.',
    },
    {
      title: 'Total Employees',
      value: data.employees.length.toString(),
      icon: Users,
      description: 'Total employees in the system.',
    },
    {
      title: 'Completed Courses',
      value: '0',
      icon: BookCheck,
      description: 'Courses you have completed.',
    },
  ];

  return (
    <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome to One Learning
        </h1>
        <p className="text-muted-foreground">
          Here's a summary of your team's learning progress.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(stat => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            Icon={stat.icon}
            description={stat.description}
          />
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">
            New Training Modules
          </h2>
          {data.modules.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2">
              {data.modules.slice(0, 2).map(module => (
                <TrainingModuleCard key={module.id} module={module} />
              ))}
            </div>
          ) : (
             <p className="text-muted-foreground">No training modules available yet.</p>
          )}
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight mb-4">
            Available Quizzes
          </h2>
          {data.quizzes.length > 0 ? (
            <div className="space-y-4">
              {data.quizzes.slice(0, 3).map(quiz => (
                <QuizCard key={quiz.id} quiz={quiz} />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No quizzes available yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
