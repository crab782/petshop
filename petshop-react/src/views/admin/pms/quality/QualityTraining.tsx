import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  Eye,
  GraduationCap,
  Calendar,
  Users,
  CheckCircle,
  Clock,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface Training {
  id: number;
  trainingName: string;
  category: string;
  description: string;
  instructor: string;
  startDate: string;
  endDate: string;
  duration: number;
  maxParticipants: number;
  currentParticipants: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: string;
}

const QualityTraining: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [trainingList, setTrainingList] = useState<Training[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [detailDialogVisible, setDetailDialogVisible] = useState(false);
  const [currentTraining, setCurrentTraining] = useState<Training | null>(null);
  const [formData, setFormData] = useState({
    trainingName: '',
    category: '',
    description: '',
    instructor: '',
    startDate: '',
    endDate: '',
    duration: 0,
    maxParticipants: 0,
    status: 'upcoming' as 'upcoming' | 'ongoing' | 'completed' | 'cancelled',
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const [statistics, setStatistics] = useState({
    totalTrainings: 0,
    ongoingTrainings: 0,
    completedTrainings: 0,
    totalParticipants: 0,
  });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      upcoming: 'secondary',
      ongoing: 'default',
      completed: 'default',
      cancelled: 'destructive',
    };
    return variants[status] || 'default';
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
      upcoming: 'Upcoming',
      ongoing: 'Ongoing',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return labels[status] || status;
  };

  const loadTrainings = async () => {
    setLoading(true);
    try {
      const mockData: Training[] = [
        {
          id: 1,
          trainingName: 'Pet Grooming Best Practices',
          category: 'grooming',
          description: 'Comprehensive training on pet grooming techniques and safety',
          instructor: 'Dr. Smith',
          startDate: '2024-06-01',
          endDate: '2024-06-03',
          duration: 8,
          maxParticipants: 20,
          currentParticipants: 15,
          status: 'upcoming',
          createdAt: new Date().toLocaleString(),
        },
        {
          id: 2,
          trainingName: 'Customer Service Excellence',
          category: 'service',
          description: 'Training on customer service skills and handling complaints',
          instructor: 'Jane Doe',
          startDate: '2024-05-15',
          endDate: '2024-05-16',
          duration: 4,
          maxParticipants: 30,
          currentParticipants: 28,
          status: 'ongoing',
          createdAt: new Date().toLocaleString(),
        },
        {
          id: 3,
          trainingName: 'Pet Safety and First Aid',
          category: 'safety',
          description: 'Emergency response and first aid for pets',
          instructor: 'Dr. Johnson',
          startDate: '2024-04-01',
          endDate: '2024-04-02',
          duration: 6,
          maxParticipants: 25,
          currentParticipants: 25,
          status: 'completed',
          createdAt: new Date().toLocaleString(),
        },
      ];
      setTrainingList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalTrainings: 36, ongoingTrainings: 5, completedTrainings: 28, totalParticipants: 456 });
    } catch (error) {
      console.error('Error loading trainings:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadTrainingsRef = useRef(loadTrainings)
  loadTrainingsRef.current = loadTrainings

  const handleOpenCreate = () => {
    setCurrentTraining(null);
    setFormData({
      trainingName: '',
      category: '',
      description: '',
      instructor: '',
      startDate: '',
      endDate: '',
      duration: 0,
      maxParticipants: 0,
      status: 'upcoming',
    });
    setDialogVisible(true);
  };

  const handleOpenEdit = (training: Training) => {
    setCurrentTraining(training);
    setFormData({
      trainingName: training.trainingName,
      category: training.category,
      description: training.description,
      instructor: training.instructor,
      startDate: training.startDate,
      endDate: training.endDate,
      duration: training.duration,
      maxParticipants: training.maxParticipants,
      status: training.status,
    });
    setDialogVisible(true);
  };

  const handleViewDetail = (training: Training) => {
    setCurrentTraining(training);
    setDetailDialogVisible(true);
  };

  const handleSubmit = async () => {
    if (!formData.trainingName || !formData.category || !formData.instructor) {
      alert('Please fill in required fields');
      return;
    }
    console.log('Submitting:', currentTraining ? 'Edit' : 'Create', formData);
    setDialogVisible(false);
    loadTrainingsRef.current();
  };

  const handleDelete = (training: Training) => {
    if (!confirm(`Are you sure you want to delete "${training.trainingName}"?`)) return;
    console.log('Deleting:', training.id);
    loadTrainingsRef.current();
  };

  useEffect(() => {
    loadTrainingsRef.current();
  }, []);

  return (
    <div className="quality-training p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <GraduationCap size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Trainings</div>
              <div className="text-2xl font-bold">{statistics.totalTrainings}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <Clock size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Ongoing</div>
              <div className="text-2xl font-bold text-cyan-500">{statistics.ongoingTrainings}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <CheckCircle size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Completed</div>
              <div className="text-2xl font-bold text-green-500">{statistics.completedTrainings}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
              <Users size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Participants</div>
              <div className="text-2xl font-bold">{statistics.totalParticipants}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Label>Keyword Search</Label>
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter training name"
                  className="w-48"
                />
              </div>

              <div className="flex items-center gap-2">
                <Label>Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-28">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button onClick={loadTrainings}>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
                <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadTrainingsRef.current(); }}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>

            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4 mr-2" />
              New Training
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">ID</th>
                  <th className="px-4 py-3 text-left font-medium">Training Name</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Instructor</th>
                  <th className="px-4 py-3 text-left font-medium">Duration</th>
                  <th className="px-4 py-3 text-left font-medium">Participants</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Start Date</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td>
                  </tr>
                ) : trainingList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td>
                  </tr>
                ) : (
                  trainingList.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3 font-medium">{item.trainingName}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{item.category}</Badge>
                      </td>
                      <td className="px-4 py-3">{item.instructor}</td>
                      <td className="px-4 py-3">{item.duration}h</td>
                      <td className="px-4 py-3">{item.currentParticipants}/{item.maxParticipants}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(item.status)}>{getStatusLabel(item.status)}</Badge>
                      </td>
                      <td className="px-4 py-3">{item.startDate}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(item)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDelete(item)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t">
            <div className="text-sm text-muted-foreground">Total {total} records</div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm">{page}</span>
              <Button size="sm" variant="outline" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{currentTraining ? 'Edit Training' : 'New Training'}</DialogTitle>
            <DialogDescription>Fill in the training information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Training Name *</Label>
              <Input
                value={formData.trainingName}
                onChange={(e) => setFormData(prev => ({ ...prev, trainingName: e.target.value }))}
                placeholder="Enter training name"
              />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grooming">Grooming</SelectItem>
                  <SelectItem value="service">Service</SelectItem>
                  <SelectItem value="safety">Safety</SelectItem>
                  <SelectItem value="management">Management</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Instructor *</Label>
              <Input
                value={formData.instructor}
                onChange={(e) => setFormData(prev => ({ ...prev, instructor: e.target.value }))}
                placeholder="Enter instructor name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Duration (hours)</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: Number(e.target.value) }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Max Participants</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.maxParticipants}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Enter description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Training Details</DialogTitle>
          </DialogHeader>
          {currentTraining && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Training Name</Label>
                <div>{currentTraining.trainingName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Category</Label>
                <div><Badge variant="outline">{currentTraining.category}</Badge></div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Instructor</Label>
                <div>{currentTraining.instructor}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Status</Label>
                <div><Badge variant={getStatusVariant(currentTraining.status)}>{getStatusLabel(currentTraining.status)}</Badge></div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Start Date</Label>
                <div>{currentTraining.startDate}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">End Date</Label>
                <div>{currentTraining.endDate}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Duration</Label>
                <div>{currentTraining.duration} hours</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Participants</Label>
                <div>{currentTraining.currentParticipants} / {currentTraining.maxParticipants}</div>
              </div>
              <div className="space-y-1 col-span-2">
                <Label className="text-muted-foreground">Description</Label>
                <div>{currentTraining.description}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QualityTraining;
