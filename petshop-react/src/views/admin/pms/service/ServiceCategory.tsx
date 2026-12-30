import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  FolderOpen,
  Layers,
} from 'lucide-react';
import {
  Card,
  CardContent,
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

interface ServiceCategory {
  id: number;
  categoryName: string;
  parentId: number | null;
  parentName?: string;
  description: string;
  sortOrder: number;
  status: 'active' | 'inactive';
  serviceCount: number;
  createdAt: string;
}

const ServiceCategory: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [categoryList, setCategoryList] = useState<ServiceCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ServiceCategory | null>(null);
  const [formData, setFormData] = useState({
    categoryName: '',
    parentId: '',
    description: '',
    sortOrder: 0,
    status: 'active' as 'active' | 'inactive',
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const [statistics, setStatistics] = useState({
    totalCategories: 0,
    activeCategories: 0,
    totalServices: 0,
  });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const mockData: ServiceCategory[] = [
        { id: 1, categoryName: 'Pet Grooming', parentId: null, description: 'Pet grooming services', sortOrder: 1, status: 'active', serviceCount: 45, createdAt: new Date().toLocaleString() },
        { id: 2, categoryName: 'Veterinary Services', parentId: null, description: 'Veterinary consultation and treatment', sortOrder: 2, status: 'active', serviceCount: 32, createdAt: new Date().toLocaleString() },
        { id: 3, categoryName: 'Pet Boarding', parentId: null, description: 'Pet boarding and daycare', sortOrder: 3, status: 'active', serviceCount: 28, createdAt: new Date().toLocaleString() },
        { id: 4, categoryName: 'Basic Grooming', parentId: 1, parentName: 'Pet Grooming', description: 'Basic grooming services', sortOrder: 1, status: 'active', serviceCount: 20, createdAt: new Date().toLocaleString() },
        { id: 5, categoryName: 'Premium Grooming', parentId: 1, parentName: 'Pet Grooming', description: 'Premium grooming services', sortOrder: 2, status: 'active', serviceCount: 25, createdAt: new Date().toLocaleString() },
      ];
      setCategoryList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalCategories: 24, activeCategories: 22, totalServices: 156 });
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadCategoriesRef = useRef(loadCategories)
  loadCategoriesRef.current = loadCategories

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({ categoryName: '', parentId: '', description: '', sortOrder: 0, status: 'active' });
    setDialogVisible(true);
  };

  const handleOpenEdit = (category: ServiceCategory) => {
    setEditingCategory(category);
    setFormData({
      categoryName: category.categoryName,
      parentId: category.parentId?.toString() || '',
      description: category.description,
      sortOrder: category.sortOrder,
      status: category.status,
    });
    setDialogVisible(true);
  };

  const handleSubmit = async () => {
    if (!formData.categoryName) {
      alert('Please enter category name');
      return;
    }
    console.log('Submitting:', editingCategory ? 'Edit' : 'Create', formData);
    setDialogVisible(false);
    loadCategoriesRef.current();
  };

  const handleDelete = (category: ServiceCategory) => {
    if (category.serviceCount > 0) {
      alert('Cannot delete category with existing services');
      return;
    }
    if (!confirm(`Are you sure you want to delete "${category.categoryName}"?`)) return;
    console.log('Deleting:', category.id);
    loadCategoriesRef.current();
  };

  useEffect(() => {
    loadCategoriesRef.current();
  }, []);

  return (
    <div className="service-category p-5">
      <div className="grid grid-cols-3 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <FolderOpen size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Categories</div>
              <div className="text-2xl font-bold">{statistics.totalCategories}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <Layers size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Active Categories</div>
              <div className="text-2xl font-bold text-green-500">{statistics.activeCategories}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <FolderOpen size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Services</div>
              <div className="text-2xl font-bold">{statistics.totalServices}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Label>Keyword Search</Label>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter category name"
                className="w-48"
              />
              <Button onClick={loadCategories}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); loadCategoriesRef.current(); }}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4 mr-2" />
              New Category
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
                  <th className="px-4 py-3 text-left font-medium">Category Name</th>
                  <th className="px-4 py-3 text-left font-medium">Parent Category</th>
                  <th className="px-4 py-3 text-left font-medium">Description</th>
                  <th className="px-4 py-3 text-left font-medium">Sort Order</th>
                  <th className="px-4 py-3 text-left font-medium">Service Count</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
                ) : categoryList.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr>
                ) : (
                  categoryList.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3 font-medium">{item.categoryName}</td>
                      <td className="px-4 py-3">{item.parentName || '-'}</td>
                      <td className="px-4 py-3">{item.description}</td>
                      <td className="px-4 py-3">{item.sortOrder}</td>
                      <td className="px-4 py-3">{item.serviceCount}</td>
                      <td className="px-4 py-3">
                        <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                          {item.status === 'active' ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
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
            <DialogTitle>{editingCategory ? 'Edit Category' : 'New Category'}</DialogTitle>
            <DialogDescription>Fill in the category information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Category Name *</Label>
              <Input
                value={formData.categoryName}
                onChange={(e) => setFormData(prev => ({ ...prev, categoryName: e.target.value }))}
                placeholder="Enter category name"
              />
            </div>
            <div className="space-y-2">
              <Label>Parent Category</Label>
              <Select value={formData.parentId} onValueChange={(v) => setFormData(prev => ({ ...prev, parentId: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None (Top Level)</SelectItem>
                  {categoryList.filter((c) => !c.parentId).map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.categoryName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input type="number" min="0" value={formData.sortOrder} onChange={(e) => setFormData(prev => ({ ...prev, sortOrder: Number(e.target.value) }))} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData(prev => ({ ...prev, status: v as 'active' | 'inactive' }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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

export default ServiceCategory;
