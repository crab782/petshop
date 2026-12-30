import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const ScheduleEdit: React.FC = () => {
  const [form, setForm] = useState({
    staffId: '',
    date: '',
    shiftType: 'morning',
    startTime: '09:00',
    endTime: '17:00',
    notes: ''
  });

  const handleSubmit = async () => {
    toast.success('保存成功');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">排班编辑</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>员工</Label>
            <select
              value={form.staffId}
              onChange={(e) => setForm(prev => ({ ...prev, staffId: e.target.value }))}
              className="w-full border rounded p-2"
            >
              <option value="">请选择员工</option>
              <option value="1">张三</option>
              <option value="2">李四</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>日期</Label>
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm(prev => ({ ...prev, date: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>班次类型</Label>
            <select
              value={form.shiftType}
              onChange={(e) => setForm(prev => ({ ...prev, shiftType: e.target.value }))}
              className="w-full border rounded p-2"
            >
              <option value="morning">早班</option>
              <option value="afternoon">中班</option>
              <option value="night">晚班</option>
              <option value="full_day">全天</option>
              <option value="rest">休息</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>开始时间</Label>
              <Input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm(prev => ({ ...prev, startTime: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>结束时间</Label>
              <Input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm(prev => ({ ...prev, endTime: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>备注</Label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full border rounded p-2 min-h-[80px]"
            />
          </div>
          <Button onClick={handleSubmit} className="w-full">保存排班</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ScheduleEdit;
