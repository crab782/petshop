import React, { useState } from 'react';
import { DollarSign, TrendingUp, Users, Package } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const MerchantHome: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    todayRevenue: 0,
    todayOrders: 0,
    todayCustomers: 0,
    totalProducts: 0,
    monthRevenue: 0,
    monthOrders: 0
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">商家首页</h1>
        <Button onClick={() => navigate('/merchant/settings')}>店铺设置</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">¥{stats.todayRevenue}</div>
                <div className="text-sm text-gray-500">今日营收</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.todayOrders}</div>
                <div className="text-sm text-gray-500">今日订单</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                <Users className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.todayCustomers}</div>
                <div className="text-sm text-gray-500">今日客户</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                <Package className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalProducts}</div>
                <div className="text-sm text-gray-500">商品总数</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold mb-4">快捷操作</h3>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" onClick={() => navigate('/merchant/products')}>商品管理</Button>
              <Button variant="outline" onClick={() => navigate('/merchant/orders')}>订单管理</Button>
              <Button variant="outline" onClick={() => navigate('/merchant/appointments')}>预约管理</Button>
              <Button variant="outline" onClick={() => navigate('/merchant/staff')}>员工管理</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold mb-4">本月数据</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">本月营收</span>
                <span className="font-medium">¥{stats.monthRevenue}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">本月订单</span>
                <span className="font-medium">{stats.monthOrders}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MerchantHome;
