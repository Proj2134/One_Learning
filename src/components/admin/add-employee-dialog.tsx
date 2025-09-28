
'use client';

import { useState } from 'react';
import type { Employee } from '@/lib/data';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addEmployee } from '@/lib/services';

type AddEmployeeDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onEmployeeAdded: () => void;
};

const departmentOptions: Employee['department'][] = ['Sales', 'Support', 'Engineering', 'HR'];
const avatarIdOptions = Array.from({ length: 5 }, (_, i) => `employee-${i + 1}`);

export function AddEmployeeDialog({ isOpen, onOpenChange, onEmployeeAdded }: AddEmployeeDialogProps) {
  const [formData, setFormData] = useState<Omit<Employee, 'id'>>({
    name: '',
    jobTitle: '',
    department: 'Sales',
    avatarId: 'employee-1',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addEmployee(formData);
      toast({ title: 'Success', description: 'Employee added successfully.' });
      onEmployeeAdded();
      onOpenChange(false);
      setFormData({ name: '', jobTitle: '', department: 'Sales', avatarId: 'employee-1' });
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to add employee.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add New Employee</DialogTitle>
            <DialogDescription>
              Enter the details for the new employee.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleInputChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="jobTitle">Job Title</Label>
              <Input id="jobTitle" name="jobTitle" value={formData.jobTitle} onChange={handleInputChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="department">Department</Label>
              <Select name="department" value={formData.department} onValueChange={(val) => handleSelectChange('department', val)} required>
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
            <div className="grid gap-2">
              <Label htmlFor="avatarId">Avatar ID</Label>
               <Select name="avatarId" value={formData.avatarId} onValueChange={(val) => handleSelectChange('avatarId', val)} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select an avatar ID" />
                </SelectTrigger>
                <SelectContent>
                  {avatarIdOptions.map(id => (
                    <SelectItem key={id} value={id}>{id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">e.g., employee-1, employee-2, etc.</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Employee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
