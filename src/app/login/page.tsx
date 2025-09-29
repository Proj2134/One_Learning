

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { signInWithEmail, signUpWithEmail } from '@/lib/firebase';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Employee } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const departmentOptions: Employee['department'][] = ['Sales', 'Support', 'Engineering', 'HR'];

export default function LoginPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState<Employee['department']>('Support');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setJobTitle('');
    setDepartment('Support');
  }

  const handleAuthAction = async () => {
    setLoading(true);
    try {
      if (isSignUp) {
        if (!name || !jobTitle || !department) {
          toast({
            title: 'Sign-Up Failed',
            description: 'Please fill out all fields.',
            variant: 'destructive',
          });
          setLoading(false);
          return;
        }
        await signUpWithEmail(name, email, password, jobTitle, department);
        toast({
          title: 'Account Created',
          description: 'Your account has been successfully created. Please sign in.',
        });
        setIsSignUp(false);
        resetForm();
      } else {
        const user = await signInWithEmail(email, password);
        if (user) {
            const isAdmin = user.email === 'admin@onelearning.xyz';
            localStorage.setItem('isAdmin', JSON.stringify(isAdmin));
            router.push('/');
        }
      }
    } catch (error: any) {
      console.error(`${isSignUp ? 'Sign-Up' : 'Sign-In'} Error:`, error);
      toast({
        title: `${isSignUp ? 'Sign-Up' : 'Login'} Failed`,
        description: error.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const toggleMode = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsSignUp(!isSignUp);
    resetForm();
  };

  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            {!isSignUp && (
               <div className="flex justify-center items-center mb-4">
                <Image src="/logo-net1.png" width={60} height={60} alt="NetOne Logo" />
              </div>
            )}
            <h1 className="text-3xl font-bold">{isSignUp ? 'Create an Account' : 'Login'}</h1>
            <p className="text-balance text-muted-foreground">
              {isSignUp ? 'Enter your details to create a new account' : 'Enter your email below to login to your account'}
            </p>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-2">
              {isSignUp && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={loading}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="jobTitle">Job Title</Label>
                    <Input
                      id="jobTitle"
                      type="text"
                      placeholder="e.g., Sales Representative"
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      disabled={loading}
                    />
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="department">Department</Label>
                     <Select value={department} onValueChange={(val: Employee['department']) => setDepartment(val)} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departmentOptions.map(dep => (
                          <SelectItem key={dep} value={dep}>{dep}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            <Button onClick={handleAuthAction} className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
              {isSignUp ? 'Create account' : 'Login'}
            </Button>
          </div>
          <div className="mt-4 flex justify-between text-sm">
            <div className="text-xs">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <a href="#" onClick={toggleMode} className="underline">
                {isSignUp ? 'Sign in' : 'Sign up'}
              </a>
            </div>
            /* {!isSignUp && (
                <Link
                    href="#"
                    className="underline text-xs"
                >
                    Forgot your password?
                </Link>
            )} */
          </div>
        </div>
      </div>
       <div className="hidden bg-muted lg:block">
        <Image
          src="/DOODLES.png"
          alt="Image"
          width="1920"
          height="1080"
          data-ai-hint="doodles background"
          className="h-screen w-full object-cover brightness-[0.4] grayscale"
        />
      </div>
    </div>
  );
}
