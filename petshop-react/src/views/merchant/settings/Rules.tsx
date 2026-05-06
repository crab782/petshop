import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const Rules: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    appointmentCancelHours: 24,
    appointmentDeposit: 0,
    maxAppointmentsPerDay: 20,
    minAppointmentInterval: 30,
    overtimeGracePeriod: 15,
    refundPolicy: ''
  });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await fetch('/api/merchant/rules', {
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
      <h1 className="text-2xl font-bold">规则设置</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>取消预约提前时间（小时）</Label>
            <Input
              type="number"
              value={form.appointmentCancelHours}
              onChange={(e) => setForm({ ...form, appointmentCancelHours: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label>预约定金金额</Label>
            <Input
              type="number"
              value={form.appointmentDeposit}
              onChange={(e) => setForm({ ...form, appoin
