import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertCircle, Calendar, DollarSign, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { useNavigate, useParams } from 'react-router-dom';

interface MerchantLoanDetail {
  id: number;
  productName: string;
  status: string;
  applyAmount: number;
  applyPeriod: number;
  interestRate: number;
  monthlyPayment: number;
  totalPeriods: number;
  repaidPeriods: number;
  repaidAmount: number;
  remainingAmount: number;
  applicationNo: string;
  createdAt: string;
  annualRevenue: number;
  monthlyAvgRevenue: number;
  creditScore: number;
  approvedAt?: string;
  disbursedAt?: string;
  firstRepaymentDate?: string;
  completedAt?: string;
  rejectReason?: string;
  repaymentSchedule?: any[];
}

const MerchantLoanDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const loanId = Number(id)
  const hasValidId = Number.isFinite(loanId) && loanId > 0
  const [loading, setLoading] = useState(false);
  const [loanDetail, setLoanDetail] = useState<MerchantLoanDetail | null>(null);

  const statusConfig = (status: string) => {
    const configs: Record<string, { text: string; variant: 'default' | 'destructive' | 'success' | 'warning' | 'secondary'; icon: any }> = {
      pending: { text: '待审核', variant: 'warning', icon: Clock },
      approved: { text: '已通过', variant: 'success', icon: CheckCircle },
      rejected: { text: '已拒绝', variant: 'destructive', icon: XCircle },
      disbursed: { text: '已放款', variant: 'success', icon: DollarSign },
      repaying: { text: '还款中', variant: 'secondary', icon: Calendar },
      completed: { text: '已完成', variant: 'success', icon: CheckCircle },
      overdue: { text: '已逾期', variant: 'destructive', icon: AlertCircle }
    };
    return configs[status] || { text: status, variant: 'secondary' as const, icon: Clock };
  };

  const formatMoney = (amount: number) => {
    if (amount >= 10000) {
      return (amount / 10000).toFixed(2) + '万';
    }
    return amount.toLocaleString() + '元';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('zh-CN');
  };

  const loadLoanDetail = async () => {
    if (!hasValidId) {
      toast.error('贷款 ID 不存在');
      setLoanDetail(null)
      setLoading(false)
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/merchant/loan/detail/${loanId}`);
      const data = await res.json();
      setLoanDetail(data.data);
    } catch (error) {
      toast.error('加载贷款详情失败');
    } finally {
      setLoading(false);
    }
  };
  const loadLoanDetailRef = useRef(loadLoanDetail)
  loadLoanDetailRef.current = loadLoanDetail

  useEffect(() => {
    if (hasValidId) {
      loadLoanDetailRef.current();
    } else {
      setLoanDetail(null)
      setLoading(false)
    }
  }, [id, hasValidId, loadLoanDetailRef]);

  if (loading) {
    return (
      <div className="loan-detail p-6">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!loanDetail) {
    return (
      <div className="loan-detail p-6 text-center py-12 text-gray-500">
        未找到贷款信息
      </div>
    );
  }

  const config = statusConfig(loanDetail.status);
  const StatusIcon = config.icon;

  return (
    <div className="loan-detail p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 className="text-xl font-semibold">贷款详情</h2>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <StatusIcon className="w-5 h-5" />
              <span className="text-lg font-semibold">{loanDetail.productName}</span>
            </div>
            <Badge variant={config.variant}>{config.text}</Badge>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-2xl font-bold text-primary">{formatMoney(loanDetail.applyAmount)}</div>
              <div className="text-sm text-gray-500 mt-1">贷款金额</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-2xl font-bold">{loanDetail.applyPeriod}个月</div>
              <div className="text-sm text-gray-500 mt-1">贷款期限</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-2xl font-bold text-red-500">{(loanDetail.interestRate * 100).toFixed(2)}%</div>
              <div className="text-sm text-gray-500 mt-1">年化利率</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <div className="text-2xl font-bold">{formatMoney(loanDetail.monthlyPayment)}</div>
              <div className="text-sm text-gray-500 mt-1">月供金额</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {(loanDetail.status === 'repaying' || loanDetail.status === 'completed') && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-base font-semibold mb-4">还款进度</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">已还期数</span>
                <span className="font-medium">{loanDetail.repaidPeriods} / {loanDetail.totalPeriods} 期</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full" 
                  style={{ width: `${(loanDetail.repaidPeriods / loanDetail.totalPeriods) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">已还金额</span>
                <span className="font-medium">{formatMoney(loanDetail.repaidAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">剩余金额</span>
                <span className="font-medium">{formatMoney(loanDetail.remainingAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="pt-6">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              申请信息
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">申请编号</span>
                <span className="font-medium">{loanDetail.applicationNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">申请时间</span>
                <span className="font-medium">{formatDate(loanDetail.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">年营业额</span>
                <span className="font-medium">{formatMoney(loanDetail.annualRevenue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">月均流水</span>
                <span className="font-medium">{formatMoney(loanDetail.monthlyAvgRevenue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">信用评分</span>
                <span className="font-medium">{loanDetail.creditScore}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              时间节点
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">申请时间</span>
                <span className="font-medium">{formatDate(loanDetail.createdAt)}</span>
              </div>
              {loanDetail.approvedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-500">审批时间</span>
                  <span className="font-medium">{formatDate(loanDetail.approvedAt)}</span>
                </div>
              )}
              {loanDetail.disbursedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-500">放款时间</span>
                  <span className="font-medium">{formatDate(loanDetail.disbursedAt)}</span>
                </div>
              )}
              {loanDetail.firstRepaymentDate && (
                <div className="flex justify-between">
                  <span className="text-gray-500">首期还款日</span>
                  <span className="font-medium">{formatDate(loanDetail.firstRepaymentDate)}</span>
                </div>
              )}
              {loanDetail.completedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-500">结清时间</span>
                  <span className="font-medium">{formatDate(loanDetail.completedAt)}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {loanDetail.rejectReason && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <h3 className="text-base font-semibold mb-2 text-red-600">拒绝原因</h3>
            <p className="text-sm text-red-500">{loanDetail.rejectReason}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MerchantLoanDetail;
