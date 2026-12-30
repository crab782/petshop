import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const IndividualApplication: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    idCard: '',
    phone: '',
    shopName: '',
    shopAddress: '',
    businessType: '',
    experience: ''
  });

  const handleSubmit = async () => {
    if (!form.name || !form.idCard || !form.phone) {
      toast.error('请填写必填项');
      return;
    }
    
    setLoading(true);
    try {
      await fetch('/api/merchant/application/individual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast.success('申请提交成功');
      navigate('/merchant/application/status');
    } catch (error) {
      toast.error('提交失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回
        </Button>
        <h1 className="text-2xl font-bold">个体工商户入驻申请</h1>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>姓名 <span className="text-red-500">*</span></Label>
            <Input
              value={form.name}
              onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="请输入姓名"
            />
          </div>
          <div className="space-y-2">
            <Label>身份证号 <span className="text-red-500">*</span></Label>
            <Input
              value={form.idCard}
              onChange={(e) => setForm(prev => ({ ...prev, idCard: e.target.value }))}
              placeholder="请输入身份证号"
            />
          </div>
          <div className="space-y-2">
            <Label>联系电话 <span className="text-red-500">*</span></Label>
            <Input
              value={form.phone}
              onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="请输入联系电话"
            />
          </div>
          <div className="space-y-2">
            <Label>店铺名称</Label>
            <Input
              value={form.shopName}
              onChange={(e) => setForm(prev => ({ ...prev, shopName: e.target.value }))}
              placeholder="请输入店铺名称"
            />
          </div>
          <div className="space-y-2">
            <Label>店铺地址</Label>
            <Input
              value={form.shopAddress}
              onChange={(e) => setForm(prev => ({ ...prev, shopAddress: e.target.value }))}
              placeholder="请输入店铺地址"
            />
          </div>
          <div className="space-y-2">
            <Label>经营类型</Label>
            <select
              value={form.businessType}
              onChange={(e) => setForm(prev => ({ ...prev, businessType: e.target.value }))}
              className="w-full border rounded p-2"
            >
              <option value="">请选择</option>
              <option value="pet_grooming">宠物美容</option>
              <option value="pet_hospital">宠物医院</option>
              <option value="pet_shop">宠物用品店</option>
              <option value="pet_training">宠物训练</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>从业经验</Label>
            <textarea
              value={form.experience}
              onChange={(e) => setForm(prev => ({ ...prev, experience: e.target.value }))}
              className="w-full border rounded p-2 min-h-[100px]"
              placeholder="请描述从业经验"
            />
          </div>
          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            提交申请
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default IndividualApplication;
