import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Employee } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';

type EmployeeCardProps = {
  employee: Employee;
};

export default function EmployeeCard({ employee }: EmployeeCardProps) {
  const placeholderImage = PlaceHolderImages.find(
    p => p.id === employee.avatarId
  );
  const fallback = employee.name
    .split(' ')
    .map(n => n[0])
    .join('');

  return (
    <Card className="text-center transition-shadow hover:shadow-lg">
      <CardHeader>
        <Avatar className="mx-auto h-24 w-24 mb-2">
          {placeholderImage && (
            <AvatarImage
              src={placeholderImage.imageUrl}
              alt={employee.name}
              data-ai-hint={placeholderImage.imageHint}
            />
          )}
          <AvatarFallback>{fallback}</AvatarFallback>
        </Avatar>
        <h3 className="text-lg font-semibold">{employee.name}</h3>
        <p className="text-sm text-muted-foreground">{employee.jobTitle}</p>
      </CardHeader>
      <CardContent>
        <Badge variant="default">{employee.department}</Badge>
      </CardContent>
    </Card>
  );
}
