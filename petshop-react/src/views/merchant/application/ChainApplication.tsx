import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const ChainApplication: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    brandName: '',
    companyName: '',
    unifiedSocialCreditCode: '',
    legalPerson: '',
    phone: '',
    storeCount: 0,
    establishmentYears: 0,
    businessScope: ''
  });

  const handleSubmit = async () => {
    if (!form.brandName || !form.companyName) {
      toast.error('请填写必填项');
      return;
    }
    
    setLoading(true);
    try {
      await fetch('/api/merchant/application/chain', {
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
        <h1 className="text-2xl font-bold">连锁品牌入驻申请</h1>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>品牌名称 <span className="text-red-500">*</span></Label>
            <Input
              value={form.brandName}
              onChange={(e) => setForm(prev => ({ ...prev, brandName: e.target.value }))}
              placeholder="请输入品牌名称"
            />
          </div>
          <div className="space-y-2">
            <Label>公司名称 <span className="text-red-500">*</span></Label>
            <Input
              value={form.companyName}
              onChange={(e) => setForm(prev => ({ ...prev, companyName: e.target.value }))}
              placeholder="请输入公司名称"
            />
          </div>
          <div className="space-y-2">
            <Label>统一社会信用代码</Label>
            <Input
              value={form.unifiedSocialCreditCode}
              onChange={(e) => setForm(prev => ({ ...prev, unifiedSocialCreditCode: e.target.value }))}
              placeholder="请输入统一社会信用代码"
            />
          </div>
          <div className="space-y-2">
            <Label>法人代表</Label>
            <Input
              value={form.legalPerson}
              onChange={(e) => setForm(prev => ({ ...prev, legalPerson: e.target.value }))}
              placeholder="请输入法人代表"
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
            <Label>门店数量</Label>
            <Input
              type="number"
              value={form.storeCount}
              onChange={(e) => setForm(prev => ({ ...prev, storeCount: parseInt(e.target.value) || 0 }))}
            />
          </div>
          <div className="space-y-2">
            <Label>经营年限</Label>
            <Input
              type="number"
              value={form.establishmentYears}
              onChange={(e) => setForm(prev => ({ ...prev, establishmentYears: parseInt(e.target.value) || 0 }))}
            />
          </div>
          <div className="space-y-2">
            <Label>经营范围</Label>
            <textarea
              value={form.businessScope}
              onChange={(e) => setForm(prev => ({ ...prev, businessScope: e.target.value }))}
              className="w-full border rounded p-2 min-h-[100px]"
              placeholder="请输入经营范围"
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

export default ChainApplication;
