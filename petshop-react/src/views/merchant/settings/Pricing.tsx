import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const Pricing: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    serviceId: '',
    serviceName: '',
    originalPrice: 0,
    currentPrice: 0,
    memberPrice: 0,
    validFrom: '',
    validTo: ''
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await fetch('/api/merchant/pricing', {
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
      <h1 className="text-2xl font-bold">价格设置</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>服务项目</Label>
            <select 
              value={form.serviceId}
              onChange={(e) => setForm(prev => ({ ...prev, serviceId: e.target.value, serviceName: e.target.options[e.target.selectedIndex]?.text || '' }))}
              className="w-full border rounded p-2"
            >
              <option value="">请选择服务项目</option>
              <option value="1">宠物洗澡</option>
              <option value="2">宠物美容</option>
              <option value="3">宠物医疗</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>原价</Label>
            <Input
              type="number"
              value={form.originalPrice}
              onChange={(e) => setForm(prev => ({ ...prev, originalPrice: parseFloat(e.target.value) || 0 }))}
            />
          </div>
          <div className="space-y-2">
            <Label>现价</Label>
            <Input
              type="number"
              value={form.currentPrice}
              onChange={(e) => setForm(prev => ({ ...prev, currentPrice: parseFloat(e.target.value) || 0 }))}
            />
          </div>
          <div className="space-y-2">
            <Label>会员价</Label>
            <Input
              type="number"
              value={form.memberPrice}
              onChange={(e) => setForm(prev => ({ ...prev, memberPrice: parseFloat(e.target.value) || 0 }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>生效日期</Label>
              <Input
                type="date"
                value={form.validFrom}
                onChange={(e) => setForm(prev => ({ ...prev, validFrom: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>失效日期</Label>
              <Input
                type="date"
                value={form.validTo}
                onChange={(e) => setForm(prev => ({ ...prev, validTo: e.target.value }))}
              />
            </div>
          </div>
          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            保存价格设置
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Pricing;
