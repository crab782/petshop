import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const ShopStatus: React.FC = () => {
  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">店铺状态</h1>
      
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">营业状态</span>
              <Badge variant="success">营业中</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">接单状态</span>
              <Badge variant="success">可接单</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">预约状态</span>
              <Badge variant="success">可预约</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShopStatus;
