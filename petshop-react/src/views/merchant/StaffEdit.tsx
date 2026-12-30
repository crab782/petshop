import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const StaffEdit: React.FC = () => {
  const [form, setForm] = useState({
    name: '',
    role: '',
    phone: '',
    email: '',
    baseSalary: 0,
    commission: 0
  });

  const handleSubmit = async () => {
    toast.success('保存成功');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">员工编辑</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>姓名</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="请输入姓名"
            />
          </div>
          <div className="space-y-2">
            <Label>角色</Label>
            <select
              value={form.role}
              onChange={(e) => setForm(prev => ({ ...prev, role: e.target.value }))}
              className="w-full border rounded p-2"
            >
              <option value="">请选择</option>
              <option value="manager">店长</option>
              <option value="groomer">美容师</option>
              <option value="assistant">助理</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>电话</Label>
            <Input
              value={form.phone}
              onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="请输入电话"
            />
          </div>
          <div className="space-y-2">
            <Label>邮箱</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
              placeholder="请输入邮箱"
            />
          </div>
          <div className="space-y-2">
            <Label>基本工资</Label>
            <Input
              type="number"
              value={form.baseSalary}
              onChange={(e) => setForm(prev => ({ ...prev, baseSalary: parseFloat(e.target.value) || 0 }))}
            />
          </div>
          <div className="space-y-2">
            <Label>提成比例</Label>
            <Input
              type="number"
              value={form.commission}
              onChange={(e) => setForm(prev => ({ ...prev, commission: parseFloat(e.target.value) || 0 }))}
              step={0.01}
            />
          </div>
          <Button onClick={handleSubmit} className="w-full">保存</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffEdit;
