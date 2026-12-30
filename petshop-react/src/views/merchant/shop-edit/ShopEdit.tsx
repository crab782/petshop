import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const ShopEdit: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    businessHours: '',
    description: '',
    logo: '',
    images: [] as string[]
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await fetch('/api/merchant/shop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast.success('保存成功');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">店铺编辑</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>店铺名称</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="请输入店铺名称"
            />
          </div>
          <div className="space-y-2">
            <Label>店铺地址</Label>
            <Input
              value={form.address}
              onChange={(e) => setForm(prev => ({ ...prev, address: e.target.value }))}
              placeholder="请输入店铺地址"
            />
          </div>
          <div className="space-y-2">
            <Label>联系电话</Label>
            <Input
              value={form.phone}
              onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="请输入联系电话"
            />
          </div>
          <div className="space-y-2">
            <Label>营业时间</Label>
            <Input
              value={form.businessHours}
              onChange={(e) => setForm(prev => ({ ...prev, businessHours: e.target.value }))}
              placeholder="请输入营业时间"
            />
          </div>
          <div className="space-y-2">
            <Label>店铺描述</Label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              className="w-full border rounded p-2 min-h-[100px]"
              placeholder="请输入店铺描述"
            />
          </div>
          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            保存
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShopEdit;
