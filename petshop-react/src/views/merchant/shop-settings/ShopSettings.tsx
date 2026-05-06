import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const ShopSettings: React.FC = () => {
  const [form, setForm] = React.useState({
    notificationSound: true,
    autoAcceptOrders: false,
    maxDailyAppointments: 20,
    appointmentBuffer: 15
  });

  const handleSubmit = async () => {
    toast.success('保存成功');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">店铺设置</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>通知声音</Label>
            <select
              value={form.notificationSound ? 'true' : 'false'}
              onChange={(e) => setForm({ ...form, notificationSound: e.target.value === 'true' })}
              className="w-full border rounded p-2"
            >
              <option value="true">开启</option>
              <option value="false">关闭</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>自动接单</Label>
            <select
              value={form.autoAcceptOrders ? 'true' : 'false'}
              onChange={(e) => setForm({ ...form, autoAcceptOrders: e.target.value === 'true' })}
              className="w-full border rounded p-2"
            >
              <option value="true">开启</option>
              <option value="false">关闭</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>每日最大预约数</Label>
            <Input
              type="number"
              value={form.maxDailyAppointments}
              onChange={(e) => setForm({ ...form, maxDailyAppointments: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label>预约间隔（分钟）</Label>
            <Input
              type="number"
              value={form.appointmentBuffer}
              onChange={(e) => setForm({ ...form, appointmentBuffer: parseInt(e.target.value) || 0 })}
            />
          </div>
          <Button onClick={handleSubmit} className="w-full">保存设置</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShopSettings;
