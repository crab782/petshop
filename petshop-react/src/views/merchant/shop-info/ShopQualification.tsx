import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const ShopQualification: React.FC = () => {
  const [qualifications, setQualifications] = React.useState<any[]>([]);

  const handleUpload = async () => {
    toast.info('上传资质功能');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">店铺资质</h1>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>营业执照</Label>
            <div className="border-2 border-dashed rounded p-4 text-center">
              <p className="text-gray-500 mb-2">点击上传营业执照</p>
              <Button variant="outline" size="sm" onClick={handleUpload}>上传</Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>行业许可证</Label>
            <div className="border-2 border-dashed rounded p-4 text-center">
              <p className="text-gray-500 mb-2">点击上传行业许可证</p>
              <Button variant="outline" size="sm" onClick={handleUpload}>上传</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ShopQualification;
