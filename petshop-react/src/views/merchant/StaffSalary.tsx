import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Plus, Download, DollarSign, Coins, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

const StaffSalary: React.FC = () => {
  const [activeTab, setActiveTab] = useState('salary');
  const [salaryList, setSalaryList] = useState<any[]>([]);
  const [performanceList, setPerformanceList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statsMonth, setStatsMonth] = useState(new Date().toISOString().slice(0, 7));

  const fetchSalary = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/salary/list');
      const data = await res.json();
      setSalaryList(data.data?.records || []);
    } catch (error) {
      toast.error('获取薪资列表失败');
    } finally {
      setLoading(false);
    }
  };
  const fetchSalaryRef = useRef(fetchSalary)
  fetchSalaryRef.current = fetchSalary

  useEffect(() => {
    fetchSalaryRef.current();
  }, []);

  return (
    <div className="salary-container p-6 space-y-6">
      <div className="border-b">
        <div className="flex gap-4">
          <button
            className={`pb-2 px-4 ${activeTab === 'salary' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
            onClick={() => setActiveTab('salary')}
          >
            薪资管理
          </button>
          <button
            className={`pb-2 px-4 ${activeTab === 'performance' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
            onClick={() => setActiveTab('performance')}
          >
            绩效考核
          </button>
          <button
            className={`pb-2 px-4 ${activeTab === 'stats' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
            onClick={() => setActiveTab('stats')}
          >
            薪资统计
          </button>
        </div>
      </div>

      {activeTab === 'salary' && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>搜索筛选</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end">
                <div className="space-y-2">
                  <Label>员工</Label>
                  <select className="border rounded p-2 w-[180px]">
                    <option value="">全部</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>月份</Label>
                  <Input type="month" className="w-[180px]" />
                </div>
                <div className="space-y-2">
                  <Label>状态</Label>
                  <select className="border rounded p-2 w-[180px]">
                    <option value="">全部</option>
                    <option value="pending">待审批</option>
                    <option value="approved">已审批</option>
                    <option value="paid">已发放</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button>
                    <Search className="h-4 w-4 mr-1" /> 搜索
                  </Button>
                  <Button variant="outline">
                    <RefreshCw className="h-4 w-4 mr-1" /> 重置
                  </Button>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-1" /> 导出报表
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left">员工姓名</th>
                        <th className="p-3 text-left">月份</th>
                        <th className="p-3 text-left">基本工资</th>
                        <th className="p-3 text-left">绩效</th>
                        <th className="p-3 text-left">佣金</th>
                        <th className="p-3 text-left">加班费</th>
                        <th className="p-3 text-left">扣款</th>
                        <th className="p-3 text-left">实发工资</th>
                        <th className="p-3 text-left">状态</th>
                        <th className="p-3 text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salaryList.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="text-center py-8 text-gray-500">暂无数据</td>
                        </tr>
                      ) : (
                        salaryList.map((row) => (
                          <tr key={row.id} className="border-b">
                            <td className="p-3">{row.staffName}</td>
                            <td className="p-3">{row.month}</td>
                            <td className="p-3">¥{row.baseSalary}</td>
                            <td className="p-3">¥{row.performanceSalary}</td>
                            <td className="p-3">¥{row.commission}</td>
                            <td className="p-3">¥{row.overtimePay}</td>
                            <td className="p-3">¥{row.deduction}</td>
                            <td className="p-3 font-medium">¥{row.actualSalary}</td>
                            <td className="p-3">
                              <Badge variant={row.status === 'paid' ? 'success' : 'warning'}>
                                {row.status === 'pending' ? '待审批' : row.status === 'approved' ? '已审批' : row.status === 'paid' ? '已发放' : '草稿'}
                              </Badge>
                            </td>
                            <td className="p-3 text-right">
                              <Button variant="link" size="sm">详情</Button>
                              {row.status === 'pending' && <Button variant="link" size="sm" className="text-green-600">审批</Button>}
                              {row.status === 'approved' && <Button variant="link" size="sm" className="text-orange-600">发放</Button>}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {activeTab === 'stats' && (
        <Card>
          <CardHeader>
            <CardTitle>薪资统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-6">
              <div className="space-y-2">
                <Label>统计月份</Label>
                <Input
                  type="month"
                  value={statsMonth}
                  onChange={(e) => setStatsMonth(e.target.value)}
                  className="w-[180px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">¥0</div>
                    <div className="text-sm text-gray-500">应发工资总额</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                    <Coins className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">¥0</div>
                    <div className="text-sm text-gray-500">实发工资总额</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">¥0</div>
                    <div className="text-sm text-gray-500">人均工资</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="text-sm font-medium">{children}</label>
);

export default StaffSalary;
