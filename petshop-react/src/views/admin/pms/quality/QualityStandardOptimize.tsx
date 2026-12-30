import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  FileText,
  Settings,
  CheckCircle,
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

interface Standard {
  id: number;
  standardName: string;
  category: string;
  description: string;
  requirements: string[];
  score: number;
  status: 'active' | 'inactive';
  version: string;
  updatedAt: string;
}

const QualityStandardOptimize: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [standardList, setStandardList] = useState<Standard[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingStandard, setEditingStandard] = useState<Standard | null>(null);
  const [formData, setFormData] = useState({
    standardName: '',
    category: '',
    description: '',
    requirements: '',
    score: 0,
    status: 'active' as 'active' | 'inactive',
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const [statistics, setStatistics] = useState({
    totalStandards: 0,
    activeStandards: 0,
    avgScore: 0,
    optimizedCount: 0,
  });

  const loadStandards = async () => {
    setLoading(true);
    try {
      const mockData: Standard[] = [
        {
          id: 1,
          standardName: 'Pet Grooming Service Standard',
          category: 'grooming',
          description: 'Standard requirements for pet grooming services',
          requirements: ['Clean equipment', 'Professional certification', 'Safety protocols'],
          score: 92,
          status: 'active',
          version: '2.0',
          updatedAt: new Date().toLocaleString(),
        },
        {
          id: 2,
          standardName: 'Veterinary Service Standard',
          category: 'veterinary',
          description: 'Standard requirements for veterinary services',
          requirements: ['Licensed veterinarian', 'Proper equipment', 'Emergency protocols'],
          score: 88,
          status: 'active',
          version: '1.5',
          updatedAt: new Date().toLocaleString(),
        },
      ];
      setStandardList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalStandards: 24, activeStandards: 20, avgScore: 85.5, optimizedCount: 15 });
    } catch (error) {
      console.error('Error loading standards:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadStandardsRef = useRef(loadStandards)
  loadStandardsRef.current = loadStandards

  const handleOpenCreate = () => {
    setEditingStandard(null);
    setFormData({ standardName: '', category: '', description: '', requirements: '', score: 0, status: 'active' });
    setDialogVisible(true);
  };

  const handleOpenEdit = (standard: Standard) => {
    setEditingStandard(standard);
    setFormData({
      standardName: standard.standardName,
      category: standard.category,
      description: standard.description,
      requirements: standard.requirements.join('\n'),
      score: standard.score,
      status: standard.status,
    });
    setDialogVisible(true);
  };

  const handleSubmit = async () => {
    if (!formData.standardName || !formData.category) {
      alert('Please fill in required fields');
      return;
    }
    console.log('Submitting:', editingStandard ? 'Edit' : 'Create', formData);
    setDialogVisible(false);
    loadStandardsRef.current();
  };

  const handleDelete = (standard: Standard) => {
    if (!confirm(`Are you sure you want to delete "${standard.standardName}"?`)) return;
    console.log('Deleting:', standard.id);
    loadStandardsRef.current();
  };

  useEffect(() => {
    loadStandardsRef.current();
  }, []);

  return (
    <div className="quality-standard-optimize p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <FileText size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Standards</div>
              <div className="text-2xl font-bold">{statistics.totalStandards}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <CheckCircle size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Active Standards</div>
              <div className="text-2xl font-bold text-green-500">{statistics.activeStandards}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <Settings size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Average Score</div>
              <div className="text-2xl font-bold">{statistics.avgScore}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
              <Settings size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Optimized Count</div>
              <div className="text-2xl font-bold">{statistics.optimizedCount}</div>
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
                  placeholder="Enter standard name"
                  className="w-48"
                />
              </div>

              <div className="flex items-center gap-2">
                <Label>Category</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-28">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All</SelectItem>
                    <SelectItem value="grooming">Grooming</SelectItem>
                    <SelectItem value="veterinary">Veterinary</SelectItem>
                    <SelectItem value="boarding">Boarding</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button onClick={loadStandards}>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
                <Button variant="outline" onClick={() => { setSearchQuery(''); setCategoryFilter(''); loadStandardsRef.current(); }}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>

            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4 mr-2" />
              New Standard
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
                  <th className="px-4 py-3 text-left font-medium">Standard Name</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Score</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Version</th>
                  <th className="px-4 py-3 text-left font-medium">Updated At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Loading...</td>
                  </tr>
                ) : standardList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">No data available</td>
                  </tr>
                ) : (
                  standardList.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3 font-medium">{item.standardName}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{item.category}</Badge>
                      </td>
                      <td className="px-4 py-3 font-bold">{item.score}</td>
                      <td className="px-4 py-3">
                        <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                          {item.status === 'active' ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">v{item.version}</td>
                      <td className="px-4 py-3">{item.updatedAt}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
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
            <DialogTitle>{editingStandard ? 'Edit Standard' : 'New Standard'}</DialogTitle>
            <DialogDescription>Fill in the standard information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Standard Name *</Label>
              <Input
                value={formData.standardName}
                onChange={(e) => setFormData(prev => ({ ...prev, standardName: e.target.value }))}
                placeholder="Enter standard name"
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
                  <SelectItem value="veterinary">Veterinary</SelectItem>
                  <SelectItem value="boarding">Boarding</SelectItem>
                </SelectContent>
              </Select>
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
            <div className="space-y-2">
              <Label>Requirements (one per line)</Label>
              <textarea
                value={formData.requirements}
                onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Enter requirements"
              />
            </div>
            <div className="space-y-2">
              <Label>Score</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={formData.score}
                onChange={(e) => setFormData(prev => ({ ...prev, score: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData(prev => ({ ...prev, status: v as 'active' | 'inactive' }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QualityStandardOptimize;
