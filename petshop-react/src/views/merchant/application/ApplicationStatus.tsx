import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface Application {
  id: number;
  type: string;
  status: string;
  submittedAt: string;
  reviewComment?: string;
}

const ApplicationStatus: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [application, setApplication] = useState<Application | null>(null);

  const fetchApplication = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/application/status');
      const data = await res.json();
      setApplication(data.data);
    } catch (error) {
      toast.error('获取申请状态失败');
    } finally {
      setLoading(false);
    }
  };
  const fetchApplicationRef = useRef(fetchApplication)
  fetchApplicationRef.current = fetchApplication

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'success' | 'warning' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive'> = {
      pending: 'warning',
      reviewing: 'secondary',
      approved: 'success',
      rejected: 'destructive'
    };
    return variants[status] || 'secondary';
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      pending: '待审核',
      reviewing: '审核中',
      approved: '已通过',
      rejected: '已拒绝'
    };
    return texts[status] || status;
  };

  useEffect(() => {
    fetchApplicationRef.current();
  }, []);

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回
        </Button>
        <h1 className="text-2xl font-bold">申请进度查询</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : !application ? (
        <Card>
          <CardContent className="pt-6 text-center py-12 text-gray-500">
            暂无申请记录
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">申请类型</div>
                <div className="font-medium">
                  {application.type === 'individual' ? '个体工商户' : application.type === 'enterprise' ? '企业' : '连锁品牌'}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">提交时间</div>
                <div className="font-medium">{new Date(application.submittedAt).toLocaleString('zh-CN')}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">当前状态</div>
                <Badge variant={getStatusVariant(application.status)}>
                  {getStatusText(application.status)}
                </Badge>
              </div>
            </div>
            {application.reviewComment && (
              <div className="p-4 bg-gray-50 rounded">
                <div className="text-sm text-gray-500 mb-2">审核意见</div>
                <div>{application.reviewComment}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ApplicationStatus;
