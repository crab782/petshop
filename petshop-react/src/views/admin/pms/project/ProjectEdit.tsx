import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2, Save, FileText } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Badge,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui';

interface ProjectTask {
  id: number;
  taskName: string;
  description?: string;
  assigneeId?: number;
  assigneeName?: string;
  dueDate: string;
  priority: string;
  status: string;
}

interface FormData {
  id?: number;
  projectName: string;
  projectType: string;
  description: string;
  startDate: string;
  endDate: string;
  budget?: number;
  targetAudience: string;
  expectedResult: string;
  actualResult?: string;
  status?: string;
  managerId?: number;
}

const projectTypeOptions = [
  { label: 'Promotion', value: 'promotion' },
  { label: 'Activity', value: 'activity' },
  { label: 'Cooperation', value: 'cooperation' },
];

const priorityOptions = [
  { label: 'Low', value: 'low', variant: 'secondary' },
  { label: 'Medium', value: 'medium', variant: 'default' },
  { label: 'High', value: 'high', variant: 'secondary' },
  { label: 'Urgent', value: 'urgent', variant: 'destructive' },
];

const ProjectEdit: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    projectName: '',
    projectType: 'promotion',
    description: '',
    startDate: '',
    endDate: '',
    budget: undefined,
    targetAudience: '',
    expectedResult: '',
    managerId: undefined,
  });

  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [taskFormData, setTaskFormData] = useState({
    taskName: '',
    description: '',
    assigneeId: undefined as number | undefined,
    dueDate: '',
    priority: 'medium',
  });

  const getPriorityVariant = (priority: string): 'default' | 'secondary' | 'destructive' => {
    const option = priorityOptions.find((p) => p.value === priority);
    return (option?.variant as 'default' | 'secondary' | 'destructive') || 'default';
  };

  const getPriorityLabel = (priority: string): string => {
    const option = priorityOptions.find((p) => p.value === priority);
    return option?.label || priority;
  };

  const getTaskStatusVariant = (status: string): 'default' | 'secondary' | 'success' => {
    if (status === 'completed') return 'success';
    if (status === 'in_progress') return 'default';
    return 'secondary';
  };

  const getTaskStatusLabel = (status: string): string => {
    if (status === 'completed') return 'Completed';
    if (status === 'in_progress') return 'In Progress';
    return 'Pending';
  };

  const fetchProjectDetail = async (id: number) => {
    setLoading(true);
    try {
      const mockData: FormData = {
        id: 1,
        projectName: 'Summer Pet Grooming Festival',
        projectType: 'promotion',
        description: 'Summer promotion for pet grooming services',
        startDate: '2024-06-01',
        endDate: '2024-08-31',
        budget: 50000,
        targetAudience: 'Pet owners aged 25-45',
        expectedResult: 'Increase grooming service bookings by 30%',
        actualResult: 'Achieved 35% increase in bookings',
        status: 'ongoing',
        managerId: 1,
      };
      setFormData(mockData);
      setTasks([
        {
          id: 1,
          taskName: 'Design promotional materials',
          description: 'Create posters and social media content',
          assigneeId: 2,
          assigneeName: 'Jane Smith',
          dueDate: '2024-05-20',
          priority: 'high',
          status: 'completed',
        },
        {
          id: 2,
          taskName: 'Partner outreach',
          description: 'Contact local pet stores for partnership',
          assigneeId: 1,
          assigneeName: 'John Doe',
          dueDate: '2024-05-25',
          priority: 'medium',
          status: 'in_progress',
        },
      ]);
    } catch (error) {
      console.error('Error fetching project detail:', error);
    } finally {
      setLoading(false);
    }
  };
  const fetchProjectDetailRef = useRef(fetchProjectDetail)
  fetchProjectDetailRef.current = fetchProjectDetail

  const handleAddTask = () => {
    setTaskDialogOpen(true);
  };

  const handleSaveTask = async () => {
    if (!formData.id) {
      alert('Please save project information first');
      return;
    }
    try {
      const newTask: ProjectTask = {
        id: Date.now(),
        ...taskFormData,
        assigneeName: 'New Assignee',
        status: 'pending',
      };
      setTasks(prev => ([...prev, newTask]));
      setTaskDialogOpen(false);
      setTaskFormData({
        taskName: '',
        description: '',
        assigneeId: undefined,
        dueDate: '',
        priority: 'medium',
      });
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleDeleteTask = async (task: ProjectTask) => {
    if (!formData.id) return;
    setTasks(tasks.filter((t) => t.id !== task.id));
  };

  const handleSubmit = async () => {
    if (!formData.projectName) {
      alert('Please enter project name');
      return;
    }
    if (!formData.projectType) {
      alert('Please select project type');
      return;
    }
    if (!formData.startDate) {
      alert('Please select start date');
      return;
    }
    if (!formData.endDate) {
      alert('Please select end date');
      return;
    }

    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      if (end < start) {
        alert('End date cannot be earlier than start date');
        return;
      }
    }

    setSubmitting(true);
    try {
      console.log('Submitting:', isEditMode ? 'Edit' : 'Create', formData);
      alert(isEditMode ? 'Update successful' : 'Create successful');
    } catch (error) {
      console.error('Error saving project:', error);
      alert(isEditMode ? 'Update failed' : 'Create failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!formData.projectName) {
      alert('Please enter project name');
      return;
    }

    setSubmitting(true);
    try {
      console.log('Saving draft:', formData);
      alert('Draft saved successfully');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    console.log('Cancel and go back');
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      setIsEditMode(true);
      fetchProjectDetailRef.current(Number(id));
    }
  }, []);

  return (
    <div className="project-edit space-y-6 p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="text-2xl font-bold">
              {isEditMode ? 'Edit Project' : 'New Project'}
            </CardTitle>
            <CardDescription>
              {isEditMode ? 'Modify project information' : 'Create new operation project'}
            </CardDescription>
          </div>
          <Button variant="outline" onClick={handleCancel}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">Basic Information</h3>
              </div>
              <div className="border-t" />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="projectName">Project Name *</Label>
                  <Input
                    id="projectName"
                    value={formData.projectName}
                    onChange={(e) => setFormData(prev => ({ ...prev, projectName: e.target.value }))}
                    placeholder="Enter project name"
                    maxLength={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="projectType">Project Type *</Label>
                  <Select
                    value={formData.projectType}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, projectType: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select project type" />
                    </SelectTrigger>
                    <SelectContent>
                      {projectTypeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="description">Project Description</Label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Enter project description"
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    placeholder="Select start date"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    placeholder="Select end date"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">Project Budget</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-muted-foreground">¥</span>
                    <Input
                      id="budget"
                      type="number"
                      min="0"
                      step="1000"
                      placeholder="0.00"
                      className="pl-7"
                      value={formData.budget || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, budget: Number(e.target.value) }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="managerId">Project Manager</Label>
                  <Select
                    value={formData.managerId?.toString()}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, managerId: Number(v) }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select manager" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">John Doe</SelectItem>
                      <SelectItem value="2">Jane Smith</SelectItem>
                      <SelectItem value="3">Mike Johnson</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">Goals and Expectations</h3>
              </div>
              <div className="border-t" />

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="targetAudience">Target Audience</Label>
                  <textarea
                    id="targetAudience"
                    value={formData.targetAudience}
                    onChange={(e) => setFormData(prev => ({ ...prev, targetAudience: e.target.value }))}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Describe target audience"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedResult">Expected Result</Label>
                  <textarea
                    id="expectedResult"
                    value={formData.expectedResult}
                    onChange={(e) => setFormData(prev => ({ ...prev, expectedResult: e.target.value }))}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Describe expected results"
                    rows={3}
                  />
                </div>

                {isEditMode && (
                  <div className="space-y-2">
                    <Label htmlFor="actualResult">Actual Result</Label>
                    <textarea
                      id="actualResult"
                      value={formData.actualResult || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, actualResult: e.target.value }))}
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Describe actual results"
                      rows={3}
                    />
                  </div>
                )}
              </div>
            </div>

            {isEditMode && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Task Breakdown</h3>
                  </div>
                  <Button type="button" size="sm" onClick={handleAddTask}>
                    <Plus className="mr-1 h-4 w-4" />
                    Add Task
                  </Button>
                </div>
                <div className="border-t" />

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Task Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Assignee</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tasks.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No tasks yet, please add tasks
                          </TableCell>
                        </TableRow>
                      ) : (
                        tasks.map((task) => (
                          <TableRow key={task.id}>
                            <TableCell className="font-medium">{task.taskName}</TableCell>
                            <TableCell>{task.description || '-'}</TableCell>
                            <TableCell>{task.assigneeName || '-'}</TableCell>
                            <TableCell>{task.dueDate}</TableCell>
                            <TableCell>
                              <Badge variant={getPriorityVariant(task.priority)}>
                                {getPriorityLabel(task.priority)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getTaskStatusVariant(task.status)}>
                                {getTaskStatusLabel(task.status)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end space-x-2">
                                <Button variant="ghost" size="sm">Edit</Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteTask(task)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-2 border-t pt-4">
              <Button type="button" onClick={handleSubmit} disabled={submitting}>
                <Save className="mr-2 h-4 w-4" />
                {isEditMode ? 'Save Changes' : 'Create Project'}
              </Button>
              <Button type="button" variant="outline" onClick={handleSaveDraft} disabled={submitting}>
                Save Draft
              </Button>
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add Task</DialogTitle>
            <DialogDescription>Fill in task information to add to project</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="taskName">Task Name *</Label>
              <Input
                id="taskName"
                value={taskFormData.taskName}
                onChange={(e) => setTaskFormData(prev => ({ ...prev, taskName: e.target.value }))}
                placeholder="Enter task name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskDescription">Task Description</Label>
              <textarea
                id="taskDescription"
                value={taskFormData.description}
                onChange={(e) => setTaskFormData(prev => ({ ...prev, description: e.target.value }))}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Enter task description"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskAssignee">Assignee</Label>
              <Select
                value={taskFormData.assigneeId?.toString()}
                onValueChange={(v) => setTaskFormData(prev => ({ ...prev, assigneeId: Number(v) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">John Doe</SelectItem>
                  <SelectItem value="2">Jane Smith</SelectItem>
                  <SelectItem value="3">Mike Johnson</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskDueDate">Due Date</Label>
              <Input
                id="taskDueDate"
                type="date"
                value={taskFormData.dueDate}
                onChange={(e) => setTaskFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                placeholder="Select due date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskPriority">Priority</Label>
              <Select
                value={taskFormData.priority}
                onValueChange={(v) => setTaskFormData(prev => ({ ...prev, priority: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTaskDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveTask}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectEdit;
