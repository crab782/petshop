import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const ScheduleList: React.FC = () => {
  const schedules = [
    { id: 1, staffName: '张三', date: '2024-01-15', shiftType: 'morning', startTime: '09:00', endTime: '17:00' },
    { id: 2, staffName: '李四', date: '2024-01-15', shiftType: 'afternoon', startTime: '13:00', endTime: '21:00' }
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">排班管理</h1>
      
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3 text-left">员工</th>
                <th className="p-3 text-left">日期</th>
                <th className="p-3 text-left">班次</th>
                <th className="p-3 text-left">时间</th>
                <th className="p-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="p-3">{item.staffName}</td>
                  <td className="p-3">{item.date}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                      {item.shiftType === 'morning' ? '早班' : '中班'}
                    </span>
                  </td>
                  <td className="p-3">{item.startTime} - {item.endTime}</td>
                  <td className="p-3 text-right">
                    <Button variant="link" size="sm">编辑</Button>
                    <Button variant="link" size="sm" className="text-red-600">删除</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ScheduleList;
