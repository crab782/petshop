import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Plus, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const StaffAttendance: React.FC = () => {
  const [activeTab, setActiveTab] = useState('attendance');
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [leaveList, setLeaveList] = useState<any[]>([]);
  const [scheduleList, setScheduleList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [leaveDialogVisible, setLeaveDialogVisible] = useState(false);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/attendance/list');
      const data = await res.json();
      setAttendanceList(data.data?.records || []);
    } catch (error) {
      toast.error('获取考勤记录失败');
    } finally {
      setLoading(false);
    }
  };
  const fetchAttendanceRef = useRef(fetchAttendance)
  fetchAttendanceRef.current = fetchAttendance

  useEffect(() => {
    fetchAttendanceRef.current();
  }, []);

  return (
    <div className="attendance-container p-6 space-y-6">
      <div className="border-b">
        <div className="flex gap-4">
          <button
            className={`pb-2 px-4 ${activeTab === 'attendance' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
            onClick={() => setActiveTab('attendance')}
          >
            考勤记录
          </button>
          <button
            className={`pb-2 px-4 ${activeTab === 'leave' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
            onClick={() => setActiveTab('leave')}
          >
            请假管理
          </button>
          <button
            className={`pb-2 px-4 ${activeTab === 'schedule' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
            onClick={() => setActiveTab('schedule')}
          >
            排班管理
          </button>
          <button
            className={`pb-2 px-4 ${activeTab === 'stats' ? 'border-b-2 border-primary font-medium' : 'text-gray-500'}`}
            onClick={() => setActiveTab('stats')}
          >
            考勤统计
          </button>
        </div>
      </div>

      {activeTab === 'attendance' && (
        <Card>
          <CardHeader>
            <CardTitle>考勤记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <Input placeholder="搜索员工" className="w-[200px]" />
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
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-3 text-left">ID</th>
                      <th className="p-3 text-left">员工姓名</th>
                      <th className="p-3 text-left">日期</th>
                      <th className="p-3 text-left">签到时间</th>
                      <th className="p-3 text-left">签退时间</th>
                      <th className="p-3 text-left">工作时长</th>
                      <th className="p-3 text-left">状态</th>
                      <th className="p-3 text-left">备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-gray-500">暂无数据</td>
                      </tr>
                    ) : (
                      attendanceList.map((row) => (
                        <tr key={row.id} className="border-b">
                          <td className="p-3">{row.id}</td>
                          <td className="p-3">{row.staffName}</td>
                          <td className="p-3">{row.date}</td>
                          <td className="p-3">{row.checkInTime || '-'}</td>
                          <td className="p-3">{row.checkOutTime || '-'}</td>
                          <td className="p-3">{row.workHours}小时</td>
                          <td className="p-3">
                            <Badge variant={row.status === 'normal' ? 'success' : 'secondary'}>
                              {row.status === 'normal' ? '正常' : row.status}
                            </Badge>
                          </td>
                          <td className="p-3">{row.remarks || '-'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'leave' && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>请假管理</CardTitle>
              <Button onClick={() => setLeaveDialogVisible(true)}>
                <Plus className="h-4 w-4 mr-1" /> 申请请假
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-left">员工姓名</th>
                    <th className="p-3 text-left">请假类型</th>
                    <th className="p-3 text-left">开始日期</th>
                    <th className="p-3 text-left">结束日期</th>
                    <th className="p-3 text-left">天数</th>
                    <th className="p-3 text-left">审批状态</th>
                    <th className="p-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-500">暂无数据</td>
                    </tr>
                  ) : (
                    leaveList.map((row) => (
                      <tr key={row.id} className="border-b">
                        <td className="p-3">{row.staffName}</td>
                        <td className="p-3">{row.leaveType}</td>
                        <td className="p-3">{row.startDate}</td>
                        <td className="p-3">{row.endDate}</td>
                        <td className="p-3">{row.days}</td>
                        <td className="p-3">
                          <Badge variant={row.status === 'approved' ? 'success' : row.status === 'pending' ? 'warning' : 'destructive'}>
                            {row.status === 'pending' ? '待审批' : row.status === 'approved' ? '已通过' : '已拒绝'}
                          </Badge>
                        </td>
                        <td className="p-3 text-right">
                          <Button variant="link" size="sm">详情</Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={leaveDialogVisible} onOpenChange={setLeaveDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>请假申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>请假类型</Label>
              <select className="w-full border rounded p-2">
                <option value="">请选择</option>
                <option value="sick">病假</option>
                <option value="personal">事假</option>
                <option value="annual">年假</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>开始日期</Label>
              <Input type="date" />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input type="date" />
            </div>
            <div className="space-y-2">
              <Label>请假原因</Label>
              <textarea className="w-full border rounded p-2 min-h-[100px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLeaveDialogVisible(false)}>取消</Button>
            <Button>提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffAttendance;
