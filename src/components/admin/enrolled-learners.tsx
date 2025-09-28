
'use client';

import type { TrainingModule, EnrolledUser } from '@/lib/data';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

type EnrolledLearnersProps = {
  module: TrainingModule;
};

// Mock data until real user enrollment is implemented
const mockEnrolledUsers: EnrolledUser[] = [
  { id: 'user1', name: 'Alice Johnson', progress: 75, avatarUrl: 'https://picsum.photos/seed/101/100/100' },
  { id: 'user2', name: 'Bob Williams', progress: 100, avatarUrl: 'https://picsum.photos/seed/102/100/100' },
  { id: 'user3', name: 'Charlie Brown', progress: 25, avatarUrl: 'https://picsum.photos/seed/103/100/100' },
  { id: 'user4', name: 'Diana Miller', progress: 50, avatarUrl: 'https://picsum.photos/seed/104/100/100' },
];

export function EnrolledLearners({ module }: EnrolledLearnersProps) {
  // Using mock data for now. Replace with `module.enrolledUsers` when available.
  const enrolledUsers = module.enrolledUsers && module.enrolledUsers.length > 0 ? module.enrolledUsers : mockEnrolledUsers;
  
  if (!enrolledUsers || enrolledUsers.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No learners are currently enrolled in this module.
      </div>
    );
  }

  return (
    <div className="p-1">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[300px]">Learner</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrolledUsers.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{user.name}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Progress value={user.progress} className="w-40" />
                  <span className="text-sm text-muted-foreground">{user.progress}%</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Badge variant={user.progress === 100 ? 'default' : 'secondary'}>
                  {user.progress === 100 ? 'Completed' : 'In Progress'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
