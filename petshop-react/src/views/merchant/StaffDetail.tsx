import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const StaffDetail: React.FC = () => {
  const staff = {
    id: 1,
    name: '张三',
    role: '美容师',
    phone: '13800138000',
    email: 'zhangsan@example.com',
    status: 'active',
    hireDate: '2023-01-15',
    baseSalary: 5000,
    commission: 0.1
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">员工详情</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-500">姓名</div>
              <div className="font-medium">{staff.name}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">角色</div>
              <div className="font-medium">{staff.role}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">电话</div>
              <div className="font-medium">{staff.phone}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">邮箱</div>
              <div className="font-medium">{staff.email}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">状态</div>
              <Badge variant={staff.status === 'active' ? 'success' : 'secondary'}>
                {staff.status === 'active' ? '在职' : '离职'}
              </Badge>
            </div>
            <div>
              <div className="text-sm text-gray-500">入职日期</div>
              <div className="font-medium">{new Date(staff.hireDate).toLocaleDateString('zh-CN')}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">基本工资</div>
              <div className="font-medium">¥{staff.baseSalary}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">提成比例</div>
              <div className="font-medium">{(staff.commission * 100).toFixed(0)}%</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffDetail;
