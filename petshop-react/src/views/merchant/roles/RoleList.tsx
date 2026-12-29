import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface Role {
  id: number;
  name: string;
  description: string;
  permissionCount: number;
  isDefault: boolean;
  createdAt: string;
}

const RoleList: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState<Role[]>([]);
  const [assignDialogVisible, setAssignDialogVisible] = useState(false);
  const [currentRole, setCurrentRole] = useState<Role | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/roles?page=1&pageSize=10');
      const data = await res.json();
      setTableData(data.data?.records || []);
    } catch (error) {
      toast.error('获取角色列表失败');
    } finally {
      setLoading(false);
    }
  };
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const handleCreate = () => {
    navigate('/merchant/roles/edit');
  };

  const handleEdit = (row: Role) => {
    navigate(`/merchant/roles/edit?id=${row.id}`);
  };

  const handleAssignPermissions = (row: Role) => {
    setCurrentRole(row);
    setAssignDialogVisible(true);
  };

  const handleDelete = async (row: Role) => {
    if (!confirm('确定要删除该角色吗？')) return;
    try {
      await fetch(`/api/merchant/roles/${row.id}`, { method: 'DELETE' });
      toast.success('删除成功');
      fetchDataRef.current();
    } catch (error) {
      toast.error('删除失败');
    }
  };

  useEffect(() => {
    fetchDataRef.current();
  }, []);

  return (
    <div className="roles-container max-w-6xl mx-auto p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">角色管理</h2>
            <Button onClick={handleCreate}>
              <Plus className="w-4 h-4 mr-1" />
              创建角色
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3 text-left">ID</th>
                    <th className="p-3 text-left">角色名称</th>
                    <th className="p-3 text-left">描述</th>
                    <th className="p-3 text-left">权限数量</th>
                    <th className="p-3 text-left">创建时间</th>
                    <th className="p-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500">暂无数据</td>
                    </tr>
                  ) : (
                    tableData.map((row) => (
                      <tr key={row.id} className="border-b">
                        <td className="p-3">{row.id}</td>
                        <td className="p-3 font-medium">{row.name}</td>
                        <td className="p-3">{row.description}</td>
                        <td className="p-3">{row.permissionCount}</td>
                        <td className="p-3">{row.createdAt}</td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>编辑</Button>
                            <Button size="sm" variant="outline" onClick={() => handleAssignPermissions(row)}>分配权限</Button>
                            {!row.isDefault && (
                              <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>删除</Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={assignDialogVisible} onOpenChange={setAssignDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>分配权限 - {currentRole?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            <div className="flex items-center gap-2 p-2 hover:bg-gray-50">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">全部权限</span>
            </div>
            <div className="flex items-center gap-2 p-2 pl-8 hover:bg-gray-50">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">用户管理</span>
            </div>
            <div className="flex items-center gap-2 p-2 pl-8 hover:bg-gray-50">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">角色管理</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogVisible(false)}>取消</Button>
            <Button>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoleList;
