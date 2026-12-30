import React, { useEffect, useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useNavigate, useSearchParams } from 'react-router-dom';

const RoleEdit: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  const rawId = searchParams.get('id');
  const roleId = rawId ? Number(rawId) : null;
  const hasValidRoleId = roleId !== null && Number.isFinite(roleId) && roleId > 0;
  const isEdit = !!rawId;

  useEffect(() => {
    if (isEdit && !hasValidRoleId) {
      toast.error('角色ID无效');
      navigate('/merchant/roles');
    }
  }, [isEdit, hasValidRoleId, navigate]);

  const handleSubmit = async () => {
    if (!form.name) {
      toast.error('请输入角色名称');
      return;
    }
    if (isEdit && !hasValidRoleId) {
      toast.error('角色ID无效');
      return;
    }

    setLoading(true);
    try {
      const url = hasValidRoleId ? `/api/merchant/roles/${roleId}` : '/api/merchant/roles';
      const method = hasValidRoleId ? 'PUT' : 'POST';
      
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast.success(hasValidRoleId ? '更新成功' : '创建成功');
      navigate('/merchant/roles');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="role-edit max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 className="text-xl font-semibold">{isEdit ? '编辑角色' : '创建角色'}</h2>
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">基本信息</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>角色名称 <span className="text-red-500">*</span></Label>
            <Input
              value={form.name}
              onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="请输入角色名称"
            />
          </div>
          <div className="space-y-2">
            <Label>描述</Label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              className="w-full border rounded p-2 min-h-[100px]"
              placeholder="请输入角色描述"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">权限配置</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-2 hover:bg-gray-50">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">全部权限</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 p-2 pl-8 hover:bg-gray-50">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">用户管理</span>
              </div>
              <div className="flex items-center gap-2 p-2 pl-8 hover:bg-gray-50">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">角色管理</span>
              </div>
              <div className="flex items-center gap-2 p-2 pl-8 hover:bg-gray-50">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">商品管理</span>
              </div>
              <div className="flex items-center gap-2 p-2 pl-8 hover:bg-gray-50">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">订单管理</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate(-1)}>取消</Button>
        <Button onClick={handleSubmit} disabled={loading}>
          <Save className="w-4 h-4 mr-1" />
          保存
        </Button>
      </div>
    </div>
  );
};

export default RoleEdit;
