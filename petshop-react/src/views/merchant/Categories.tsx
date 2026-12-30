import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface Category {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  sort: number;
  status: number;
  createdAt: string;
}

const Categories: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [createDialogVisible, setCreateDialogVisible] = useState(false);
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    icon: '',
    sort: 0,
    status: 1
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/categories');
      const data = await res.json();
      setCategoryList(data.data || []);
    } catch (error) {
      toast.error('获取分类列表失败');
    } finally {
      setLoading(false);
    }
  };
  const fetchCategoriesRef = useRef(fetchCategories)
  fetchCategoriesRef.current = fetchCategories

  const openCreateDialog = () => {
    setForm({ name: '', description: '', icon: '', sort: 0, status: 1 });
    setCreateDialogVisible(true);
  };

  const openEditDialog = (category: Category) => {
    setForm({
      name: category.name,
      description: category.description || '',
      icon: category.icon || '',
      sort: category.sort,
      status: category.status
    });
    setCurrentCategory(category);
    setEditDialogVisible(true);
  };

  const handleCreate = async () => {
    if (!form.name) {
      toast.error('请输入分类名称');
      return;
    }
    try {
      await fetch('/api/merchant/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast.success('创建成功');
      setCreateDialogVisible(false);
      fetchCategoriesRef.current();
    } catch (error) {
      toast.error('创建失败');
    }
  };

  const handleEdit = async () => {
    if (!form.name || !currentCategory) {
      toast.error('请输入分类名称');
      return;
    }
    try {
      await fetch(`/api/merchant/categories/${currentCategory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast.success('更新成功');
      setEditDialogVisible(false);
      fetchCategoriesRef.current();
    } catch (error) {
      toast.error('更新失败');
    }
  };

  const handleDelete = async () => {
    if (!currentCategory) return;
    try {
      await fetch(`/api/merchant/categories/${currentCategory.id}`, { method: 'DELETE' });
      toast.success('删除成功');
      setDeleteDialogVisible(false);
      fetchCategoriesRef.current();
    } catch (error) {
      toast.error('删除失败');
    }
  };

  const toggleStatus = async (category: Category) => {
    try {
      await fetch(`/api/merchant/categories/${category.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...category, status: category.status === 1 ? 0 : 1 })
      });
      toast.success('状态更新成功');
      fetchCategoriesRef.current();
    } catch (error) {
      toast.error('状态更新失败');
    }
  };

  useEffect(() => {
    fetchCategoriesRef.current();
  }, []);

  return (
    <div className="categories-page max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">分类管理</h1>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-1" />
          添加分类
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-left">分类名称</th>
                    <th className="p-3 text-left">描述</th>
                    <th className="p-3 text-left">排序</th>
                    <th className="p-3 text-left">状态</th>
                    <th className="p-3 text-left">创建时间</th>
                    <th className="p-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500">暂无分类数据</td>
                    </tr>
                  ) : (
                    categoryList.map((category) => (
                      <tr key={category.id} className="border-b">
                        <td className="p-3 font-medium">{category.name}</td>
                        <td className="p-3 max-w-[200px] truncate">{category.description || '-'}</td>
                        <td className="p-3">{category.sort}</td>
                        <td className="p-3">
                          <Badge variant={category.status === 1 ? 'default' : 'secondary'}>
                            {category.status === 1 ? '启用' : '禁用'}
                          </Badge>
                        </td>
                        <td className="p-3">{new Date(category.createdAt).toLocaleDateString('zh-CN')}</td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => toggleStatus(category)}>
                              {category.status === 0 ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(category)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => { setCurrentCategory(category); setDeleteDialogVisible(true); }}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={createDialogVisible} onOpenChange={setCreateDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加分类</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>分类名称 <span className="text-red-500">*</span></Label>
              <Input
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入分类名称"
              />
            </div>
            <div className="space-y-2">
              <Label>描述</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                className="w-full border rounded p-2 min-h-[80px]"
                placeholder="请输入分类描述"
              />
            </div>
            <div className="space-y-2">
              <Label>图标</Label>
              <Input
                value={form.icon}
                onChange={(e) => setForm(prev => ({ ...prev, icon: e.target.value }))}
                placeholder="请输入图标名称"
              />
            </div>
            <div className="space-y-2">
              <Label>排序</Label>
              <Input
                type="number"
                value={form.sort}
                onChange={(e) => setForm(prev => ({ ...prev, sort: parseInt(e.target.value) || 0 }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogVisible(false)}>取消</Button>
            <Button onClick={handleCreate}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogVisible} onOpenChange={setEditDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑分类</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>分类名称 <span className="text-red-500">*</span></Label>
              <Input
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入分类名称"
              />
            </div>
            <div className="space-y-2">
              <Label>描述</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                className="w-full border rounded p-2 min-h-[80px]"
                placeholder="请输入分类描述"
              />
            </div>
            <div className="space-y-2">
              <Label>图标</Label>
              <Input
                value={form.icon}
                onChange={(e) => setForm(prev => ({ ...prev, icon: e.target.value }))}
                placeholder="请输入图标名称"
              />
            </div>
            <div className="space-y-2">
              <Label>排序</Label>
              <Input
                type="number"
                value={form.sort}
                onChange={(e) => setForm(prev => ({ ...prev, sort: parseInt(e.target.value) || 0 }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogVisible(false)}>取消</Button>
            <Button onClick={handleEdit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogVisible} onOpenChange={setDeleteDialogVisible}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除分类 "{currentCategory?.name}" 吗？此操作不可恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialogVisible(false)}>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>确定</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Categories;
