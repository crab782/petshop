import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/Label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface MerchantLoan {
  id: number;
  loanNo: string;
  loanAmount: number;
  period: number;
  interestRate: number;
  monthlyPayment: number;
  status: string;
  disbursedAt: string;
}

interface MerchantLoanApplication {
  id: number;
  applicationNo: string;
  applyAmount: number;
  applyPeriod: number;
  approvedAmount?: number;
  status: string;
  submittedAt: string;
  reviewComment?: string;
}

interface LoanStats {
  totalLoans: number;
  activeLoans: number;
  completedLoans: number;
  overdueLoans: number;
}

const MerchantMyLoans: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('loans');
  const [loansLoading, setLoansLoading] = useState(false);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [repayLoading, setRepayLoading] = useState(false);
  const [repayDialogVisible, setRepayDialogVisible] = useState(false);
  const [loans, setLoans] = useState<MerchantLoan[]>([]);
  const [applications, setApplications] = useState<MerchantLoanApplication[]>([]);
  const [currentLoan, setCurrentLoan] = useState<MerchantLoan | null>(null);
  const [loansPage, setLoansPage] = useState(1);
  const [loansTotal, setLoansTotal] = useState(0);
  const [applicationsPage, setApplicationsPage] = useState(1);
  const [applicationsTotal, setApplicationsTotal] = useState(0);
  const [loanStats, setLoanStats] = useState<LoanStats>({
    totalLoans: 0,
    activeLoans: 0,
    completedLoans: 0,
    overdueLoans: 0
  });

  const formatMoney = (amount: number) => {
    if (amount >= 10000) {
      return (amount / 10000).toFixed(2) + '万';
    }
    return amount.toLocaleString() + '元';
  };

  const formatDate = (date: string) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('zh-CN');
  };

  const getStatusVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' => {
    const variants: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary'> = {
      active: 'default',
      completed: 'success',
      overdue: 'destructive'
    };
    return variants[status] || 'secondary';
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      active: '进行中',
      completed: '已完成',
      overdue: '逾期'
    };
    return texts[status] || status;
  };

  const getApplicationStatusVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' => {
    const variants: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary'> = {
      pending: 'warning',
      approved: 'success',
      rejected: 'destructive',
      disbursed: 'default',
      cancelled: 'secondary'
    };
    return variants[status] || 'secondary';
  };

  const getApplicationStatusText = (status: string) => {
    const texts: Record<string, string> = {
      pending: '待审核',
      approved: '已通过',
      rejected: '已拒绝',
      disbursed: '已放款',
      cancelled: '已取消'
    };
    return texts[status] || status;
  };

  const loadLoans = async () => {
    setLoansLoading(true);
    try {
      const res = await fetch(`/api/merchant/loan/my-loans?page=${loansPage - 1}&size=10`);
      const data = await res.json();
      setLoans(data.data?.content || []);
      setLoansTotal(data.data?.totalElements || 0);
    } catch (error) {
      toast.error('加载贷款列表失败');
    } finally {
      setLoansLoading(false);
    }
  };
  const loadLoansRef = useRef(loadLoans)
  loadLoansRef.current = loadLoans

  const loadApplications = async () => {
    setApplicationsLoading(true);
    try {
      const res = await fetch(`/api/merchant/loan/my-applications?page=${applicationsPage - 1}&size=10`);
      const data = await res.json();
      setApplications(data.data?.content || []);
      setApplicationsTotal(data.data?.totalElements || 0);
    } catch (error) {
      toast.error('加载申请列表失败');
    } finally {
      setApplicationsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await fetch('/api/merchant/loan/stats');
      const data = await res.json();
      setLoanStats(data.data || loanStats);
    } catch (error) {
      console.error('加载统计失败');
    }
  };
  const loadStatsRef = useRef(loadStats)
  loadStatsRef.current = loadStats

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'loans') {
      loadLoansRef.current();
    } else {
      loadApplications();
    }
  };

  const goToApply = () => {
    navigate('/merchant/finance/merchant-loan/products');
  };

  const viewDetail = (loan: MerchantLoan) => {
    navigate(`/merchant/finance/merchant-loan/detail/${loan.id}`);
  };

  const repay = async (loan: MerchantLoan) => {
    setCurrentLoan(loan);
    setRepayDialogVisible(true);
  };

  const confirmRepay = async () => {
    if (!currentLoan) return;
    
    setRepayLoading(true);
    try {
      await fetch(`/api/merchant/loan/${currentLoan.id}/repay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: currentLoan.monthlyPayment })
      });
      toast.success('还款成功');
      setRepayDialogVisible(false);
      loadLoansRef.current();
      loadStatsRef.current();
    } catch (error: any) {
      toast.error(error.message || '还款失败');
    } finally {
      setRepayLoading(false);
    }
  };

  useEffect(() => {
    loadLoansRef.current();
    loadStatsRef.current();
  }, []);

  return (
    <div className="my-loans p-6 space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-2xl font-bold">我的贷款</CardTitle>
          <Button onClick={goToApply}>申请贷款</Button>
        </CardHeader>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500">贷款总数</div>
            <div className="text-3xl font-bold">{loanStats.totalLoans}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500">进行中</div>
            <div className="text-3xl font-bold text-green-600">{loanStats.activeLoans}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500">已完成</div>
            <div className="text-3xl font-bold text-gray-600">{loanStats.completedLoans}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500">逾期</div>
            <div className="text-3xl font-bold text-red-600">{loanStats.overdueLoans}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 border-b">
            <button
              className={`p-4 font-medium ${activeTab === 'loans' ? 'border-b-2 border-primary' : 'text-gray-500'}`}
              onClick={() => handleTabChange('loans')}
            >
              我的贷款
            </button>
            <button
              className={`p-4 font-medium ${activeTab === 'applications' ? 'border-b-2 border-primary' : 'text-gray-500'}`}
              onClick={() => handleTabChange('applications')}
            >
              申请记录
            </button>
          </div>

          {activeTab === 'loans' && (
            <div className="p-4">
              {loansLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : loans.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <Package className="h-12 w-12 mb-3" />
                  <p>暂无贷款数据</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left">贷款编号</th>
                        <th className="p-3 text-left">贷款金额</th>
                        <th className="p-3 text-left">期限</th>
                        <th className="p-3 text-left">年化利率</th>
                        <th className="p-3 text-left">月供</th>
                        <th className="p-3 text-left">状态</th>
                        <th className="p-3 text-left">放款时间</th>
                        <th className="p-3 text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loans.map((row) => (
                        <tr key={row.loanNo} className="border-b">
                          <td className="p-3">{row.loanNo}</td>
                          <td className="p-3 font-medium">{formatMoney(row.loanAmount)}</td>
                          <td className="p-3">{row.period}个月</td>
                          <td className="p-3">{(row.interestRate * 100).toFixed(2)}%</td>
                          <td className="p-3 font-medium">{formatMoney(row.monthlyPayment)}</td>
                          <td className="p-3">
                            <Badge variant={getStatusVariant(row.status)}>
                              {getStatusText(row.status)}
                            </Badge>
                          </td>
                          <td className="p-3">{formatDate(row.disbursedAt)}</td>
                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="sm" onClick={() => viewDetail(row)}>详情</Button>
                              {row.status === 'active' && (
                                <Button size="sm" onClick={() => repay(row)}>还款</Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="p-4">
              {applicationsLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : applications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <Package className="h-12 w-12 mb-3" />
                  <p>暂无申请记录</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left">申请编号</th>
                        <th className="p-3 text-left">申请金额</th>
                        <th className="p-3 text-left">申请期限</th>
                        <th className="p-3 text-left">批准金额</th>
                        <th className="p-3 text-left">状态</th>
                        <th className="p-3 text-left">提交时间</th>
                        <th className="p-3 text-left">审核意见</th>
                        <th className="p-3 text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((row) => (
                        <tr key={row.applicationNo} className="border-b">
                          <td className="p-3">{row.applicationNo}</td>
                          <td className="p-3 font-medium">{formatMoney(row.applyAmount)}</td>
                          <td className="p-3">{row.applyPeriod}个月</td>
                          <td className="p-3">{row.approvedAmount ? formatMoney(row.approvedAmount) : '-'}</td>
                          <td className="p-3">
                            <Badge variant={getApplicationStatusVariant(row.status)}>
                              {getApplicationStatusText(row.status)}
                            </Badge>
                          </td>
                          <td className="p-3">{formatDate(row.submittedAt)}</td>
                          <td className="p-3">{row.reviewComment || '-'}</td>
                          <td className="p-3 text-right">
                            <Button variant="outline" size="sm">详情</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={repayDialogVisible} onOpenChange={setRepayDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>还款</DialogTitle>
          </DialogHeader>
          {currentLoan && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>贷款编号</Label>
                <span className="text-sm">{currentLoan.loanNo}</span>
              </div>
              <div className="space-y-2">
                <Label>贷款金额</Label>
                <span className="text-sm">{formatMoney(currentLoan.loanAmount)}</span>
              </div>
              <div className="space-y-2">
                <Label>月供金额</Label>
                <span className="text-sm">{formatMoney(currentLoan.monthlyPayment)}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRepayDialogVisible(false)}>取消</Button>
            <Button onClick={confirmRepay} disabled={repayLoading}>
              {repayLoading ? '处理中...' : '确认还款'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MerchantMyLoans;
