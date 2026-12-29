import { useRef } from 'react'
import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

interface QueueItem {
  id: number;
  queueNumber: number;
  customerName?: string;
  petName: string;
  appointmentTime: string;
  checkInTime: string;
  checkInType: 'early' | 'normal' | 'late';
  status: 'waiting' | 'called' | 'serving' | 'completed' | 'skipped';
}

const Queue: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [waitingQueue, setWaitingQueue] = useState<QueueItem[]>([]);
  const [currentCustomer, setCurrentCustomer] = useState<QueueItem | null>(null);
  const [statistics, setStatistics] = useState({
    totalWaiting: 0,
    completedToday: 0,
    avgWaitTime: 0
  });

  const fetchQueueData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/queue/waiting');
      const data = await res.json();
      setWaitingQueue(data.data?.queue || []);
      setStatistics(data.data || statistics);
      
      const called = (data.data?.queue || []).find((item: QueueItem) => item.status === 'called' || item.status === 'serving');
      setCurrentCustomer(called || null);
    } catch (error) {
      toast.error('获取排队数据失败');
    } finally {
      setLoading(false);
    }
  };
  const fetchQueueDataRef = useRef(fetchQueueData)
  fetchQueueDataRef.current = fetchQueueData

  const callNext = async () => {
    try {
      const res = await fetch('/api/merchant/queue/call-next', { method: 'POST' });
      const data = await res.json();
      if (data.data) {
        toast.success(`叫号成功，请 ${data.data.queueNumber} 号顾客到服务台`);
        fetchQueueData();
      }
    } catch (error: any) {
      toast.error(error.message || '叫号失败');
    }
  };

  const completeService = async (id: number) => {
    try {
      await fetch(`/api/merchant/queue/${id}/complete`, { method: 'POST' });
      toast.success('服务完成');
      fetchQueueData();
    } catch (error) {
      toast.error('操作失败');
    }
  };

  const skipCustomer = async (id: number) => {
    try {
      await fetch(`/api/merchant/queue/${id}/skip`, { method: 'POST' });
      toast.success('已跳过该顾客');
      fetchQueueData();
    } catch (error) {
      toast.error('操作失败');
    }
  };

  React.useEffect(() => {
    fetchQueueDataRef.current();
  }, [fetchQueueDataRef]);

  return (
    <div className="p-6 bg-gray-50 min-h-[calc(100vh-60px)] space-y-6">
      <div className="flex justify-between items-center bg-white p-5 rounded-lg shadow">
        <div>
          <h1 className="text-2xl text-gray-800 mb-2">排队叫号</h1>
          <div className="text-sm text-gray-500">{new Date().toLocaleString('zh-CN')}</div>
        </div>
        <Button onClick={fetchQueueData} variant="outline" size="icon" disabled={loading}>
          <span className={loading ? 'animate-spin' : ''}>🔄</span>
        </Button>
      </div>

      {currentCustomer ? (
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500 mb-2">当前服务</div>
            <div className="text-6xl font-bold text-blue-500 mb-5">{currentCustomer.queueNumber}</div>
            <div className="flex justify-center gap-8 mb-5">
              <div className="text-sm">
                <span className="text-gray-500 mr-2">顾客:</span>
                <span>{currentCustomer.customerName || '顾客'}</span>
              </div>
              <div className="text-sm">
                <span className="text-gray-500 mr-2">宠物:</span>
                <span>{currentCustomer.petName}</span>
              </div>
              <div className="text-sm">
                <span className="text-gray-500 mr-2">预约时间:</span>
                <span>{new Date(currentCustomer.appointmentTime).toLocaleString('zh-CN')}</span>
              </div>
            </div>
            <div className="flex justify-center gap-4">
              {currentCustomer.status === 'called' && (
                <Button onClick={() => setCurrentCustomer({ ...currentCustomer, status: 'serving' })} size="lg">
                  开始服务
                </Button>
              )}
              {currentCustomer.status === 'serving' && (
                <Button onClick={() => completeService(currentCustomer.id)} variant="success" size="lg">
                  完成服务
                </Button>
              )}
              <Button onClick={() => skipCustomer(currentCustomer.id)} variant="outline" size="lg">
                跳过
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-gray-500 mb-4">暂无服务中的顾客</div>
            <Button onClick={callNext}>开始叫号</Button>
          </CardContent>
        </Card>
      )}

      <div className="text-center">
        <Button 
          onClick={callNext}
          disabled={waitingQueue.filter(i => i.status === 'waiting').length === 0}
          size="lg"
          className="w-[200px] h-[60px] text-lg"
        >
          <Bell className="w-5 h-5 mr-2" />
          叫号
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-blue-500 mb-2">{statistics.totalWaiting}</div>
            <div className="text-sm text-gray-500">等待中</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-blue-500 mb-2">{statistics.completedToday}</div>
            <div className="text-sm text-gray-500">今日完成</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-blue-500 mb-2">{statistics.avgWaitTime}分钟</div>
            <div className="text-sm text-gray-500">平均等待</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <h2 className="text-lg text-gray-800">等待队列</h2>
            <Badge variant="outline">{waitingQueue.filter(i => i.status === 'waiting').length} 人等待</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : waitingQueue.filter(i => i.status === 'waiting').length === 0 ? (
            <div className="text-center text-gray-500 py-8">暂无等待顾客</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-3 text-center">排队号</th>
                    <th className="p-3 text-left">顾客</th>
                    <th className="p-3 text-left">宠物</th>
                    <th className="p-3 text-left">预约时间</th>
                    <th className="p-3 text-center">签到类型</th>
                    <th className="p-3 text-center">状态</th>
                    <th className="p-3 text-center">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {waitingQueue.filter(i => i.status === 'waiting').map((row) => (
                    <tr key={row.id} className="border-b">
                      <td className="p-3 text-center">
                        <span className="text-lg font-bold text-blue-500">{row.queueNumber}</span>
                      </td>
                      <td className="p-3">{row.customerName || '顾客'}</td>
                      <td className="p-3">{row.petName}</td>
                      <td className="p-3">{new Date(row.appointmentTime).toLocaleString('zh-CN')}</td>
                      <td className="p-3 text-center">
                        <Badge variant={row.checkInType === 'normal' ? 'outline' : row.checkInType === 'early' ? 'default' : 'destructive'}>
                          {row.checkInType === 'normal' ? '准时' : row.checkInType === 'early' ? '提前' : '迟到'}
                        </Badge>
                      </td>
                      <td className="p-3 text-center">
                        <Badge variant="secondary">等待中</Badge>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex justify-center gap-2">
                          <Button size="sm" onClick={() => completeService(row.id)}>完成</Button>
                          <Button variant="outline" size="sm" onClick={() => skipCustomer(row.id)}>跳过</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Queue;
