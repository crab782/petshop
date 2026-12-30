import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const EnterpriseApplication: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    unifiedSocialCreditCode: '',
    legalPerson: '',
    phone: '',
    shopName: '',
    shopAddress: '',
    registeredCapital: '',
    establishmentDate: '',
    businessScope: ''
  });

  const handleSubmit = async () => {
    if (!form.companyName || !form.unifiedSocialCreditCode || !form.legalPerson) {
      toast.error('请填写必填项');
      return;
    }
    
    setLoading(true);
    try {
      await fetch('/api/merchant/application/enterprise', {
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
        <h1 className="text-2xl font-bold">企业入驻申请</h1>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>公司名称 <span className="text-red-500">*</span></Label>
            <Input
              value={form.companyName}
              onChange={(e) => setForm(prev => ({ ...prev, companyName: e.target.value }))}
              placeholder="请输入公司名称"
            />
          </div>
          <div className="space-y-2">
            <Label>统一社会信用代码 <span className="text-red-500">*</span></Label>
            <Input
              value={form.unifiedSocialCreditCode}
              onChange={(e) => setForm(prev => ({ ...prev, unifiedSocialCreditCode: e.target.value }))}
              placeholder="请输入统一社会信用代码"
            />
          </div>
          <div className="space-y-2">
            <Label>法人代表 <span className="text-red-500">*</span></Label>
            <Input
              value={form.legalPerson}
              onChange={(e) => setForm(prev => ({ ...prev, legalPerson: e.target.value }))}
              placeholder="请输入法人代表"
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
            <Label>注册资本</Label>
            <Input
              value={form.registeredCapital}
              onChange={(e) => setForm(prev => ({ ...prev, registeredCapital: e.target.value }))}
              placeholder="请输入注册资本"
            />
          </div>
          <div className="space-y-2">
            <Label>成立日期</Label>
            <Input
              type="date"
              value={form.establishmentDate}
              onChange={(e) => setForm(prev => ({ ...prev, establishmentDate: e.target.value }))}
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

export default EnterpriseApplication;
