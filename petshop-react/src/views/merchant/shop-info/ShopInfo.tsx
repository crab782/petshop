import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ShopInfo: React.FC = () => {
  const shop = {
    name: '示例店铺',
    address: '北京市朝阳区 xxx 街道',
    phone: '13800138000',
    businessHours: '09:00-21:00',
    status: 'active',
    createdAt: '2024-01-01'
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">店铺信息</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-500">店铺名称</div>
              <div className="font-medium">{shop.name}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">经营状态</div>
              <Badge variant={shop.status === 'active' ? 'success' : 'secondary'}>
                {shop.status === 'active' ? '营业中' : '已关闭'}
              </Badge>
            </div>
            <div>
              <div className="text-sm text-gray-500">店铺地址</div>
              <div className="font-medium">{shop.address}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">联系电话</div>
              <div className="font-medium">{shop.phone}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">营业时间</div>
              <div className="font-medium">{shop.businessHours}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">创建时间</div>
              <div className="font-medium">{new Date(shop.createdAt!).toLocaleDateString('zh-CN')}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShopInfo;
