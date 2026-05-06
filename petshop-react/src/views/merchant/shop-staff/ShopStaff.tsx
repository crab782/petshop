import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const ShopStaff: React.FC = () => {
  const staffList = [
    { id: 1, name: '张三', role: '店长', phone: '13800138000', status: 'active' },
    { id: 2, name: '李四', role: '美容师', phone: '13800138001', status: 'active' },
    { id: 3, name: '王五', role: '助理', phone: '13800138002', status: 'inactive' }
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">店铺员工</h1>
      
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3 text-left">姓名</th>
                <th className="p-3 text-left">角色</th>
                <th className="p-3 text-left">电话</th>
                <th className="p-3 text-left">状态</th>
                <th className="p-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {staffList.map((staff) => (
                <tr key={staff.id} className="border-b">
                  <td className="p-3">{staff.name}</td>
                  <td className="p-3">{staff.role}</td>
                  <td className="p-3">{staff.phone}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${staff.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {staff.status === 'active' ? '在职' : '离职'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Button variant="link" size="sm">编辑</Button>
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

export default ShopStaff;
