import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, TriangleAlert, Timer, Monitor, TrendingUp, PieChart, Gauge, CheckCircle } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  Badge,
} from '@/components/ui';

interface RealtimeData {
  pendingCount: number;
  confirmedCount: number;
  completedTodayCount: number;
  cancelledTodayCount: number;
  currentWaitCount: number;
}

interface Warning {
  id: number;
  type: string;
  message: string;
  level: 'warning' | 'danger';
  time: string;
}

const AppointmentMonitor: React.FC = () => {
  const [realtimeData, setRealtimeData] = useState<RealtimeData>({
    pendingCount: 0,
    confirmedCount: 0,
    completedTodayCount: 0,
    cancelledTodayCount: 0,
    currentWaitCount: 0,
  });

  const [completionRate, setCompletionRate] = useState(0);
  const [cancellationRate, setCancellationRate] = useState(0);
  const [loading, setLoading] = useState(false);
  const [warningList, setWarningList] = useState<Warning[]>([]);

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('zh-CN', { hour12: false });
  };

  const loadRealtimeData = useCallback(async () => {
    setLoading(true);
    try {
      const mockData: RealtimeData = {
        pendingCount: 25,
        confirmedCount: 48,
        completedTodayCount: 156,
        cancelledTodayCount: 12,
        currentWaitCount: 8,
      };
      setRealtimeData(mockData);

      const total = mockData.completedTodayCount + mockData.cancelledTodayCount;
      if (total > 0) {
        setCompletionRate((mockData.completedTodayCount / total) * 100);
        setCancellationRate((mockData.cancelledTodayCount / total) * 100);
      }
    } catch (error) {
      console.error('Failed to load realtime data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const generateWarnings = useCallback(() => {
    const warnings: Warning[] = [];

    if (realtimeData.pendingCount > 20) {
      warnings.push({
        id: 1,
        type: 'Too Many Pending',
        message: `Currently ${realtimeData.pendingCount} pending appointments, please process in time`,
        level: 'danger',
        time: formatTime(new Date()),
      });
    }

    if (completionRate < 60) {
      warnings.push({
        id: 2,
        type: 'Low Completion Rate',
        message: `Today's completion rate is only ${completionRate.toFixed(1)}%, below normal level`,
        level: 'danger',
        time: formatTime(new Date()),
      });
    }

    if (cancellationRate > 20) {
      warnings.push({
        id: 3,
        type: 'High Cancellation Rate',
        message: `Today's cancellation rate is ${cancellationRate.toFixed(1)}%, above normal level`,
        level: 'warning',
        time: formatTime(new Date()),
      });
    }

    if (realtimeData.currentWaitCount > 10) {
      warnings.push({
        id: 4,
        type: 'Too Many Waiting',
        message: `Currently ${realtimeData.currentWaitCount} customers waiting`,
        level: 'warning',
        time: formatTime(new Date()),
      });
    }

    setWarningList(warnings);
  }, [realtimeData, completionRate, cancellationRate]);

  const refreshAllData = () => {
    loadRealtimeData();
    generateWarnings();
  };

  useEffect(() => {
    loadRealtimeData();
    const timer = setInterval(() => {
      loadRealtimeData();
      generateWarnings();
    }, 30000);

    return () => clearInterval(timer);
  }, [loadRealtimeData, generateWarnings]);

  useEffect(() => {
    generateWarnings();
  }, [generateWarnings]);

  return (
    <div className="appointment-monitor p-5 bg-gradient-to-br from-[#1a1a2e] to-[#16213e] min-h-screen">
      <div className="page-header flex justify-between items-center mb-5">
        <div className="header-left">
          <h2 className="text-2xl text-white flex items-center gap-2 mb-1">
            <Monitor className="w-6 h-6" />
            Appointment Monitor Dashboard
          </h2>
          <p className="text-gray-400 text-sm">PMS System - Real-time Appointment Status and Exception Alert</p>
        </div>
        <div className="header-right flex items-center">
          <Badge variant="secondary" className="mr-2">
            <Timer className="w-3 h-3 mr-1" />
            Auto Refresh (30s)
          </Badge>
          <Button variant="default" disabled={loading} onClick={refreshAllData}>
            <RefreshCw className="w-4 h-4 mr-1" />
            Refresh Now
          </Button>
        </div>
      </div>

      <div className="stats-row grid grid-cols-5 gap-5 mb-5">
        <Card className="stat-card bg-gradient-to-br from-[rgba(245,108,108,0.3)] to-[rgba(245,108,108,0.1)] backdrop-blur-lg border border-white/20 hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-300 mb-2">Pending Appointments</div>
            <div className="stat-value text-3xl font-bold text-white mb-2">{realtimeData.pendingCount}</div>
            <div className="stat-detail text-xs text-gray-400">Need timely processing</div>
          </CardContent>
        </Card>

        <Card className="stat-card bg-gradient-to-br from-[rgba(64,158,255,0.3)] to-[rgba(64,158,255,0.1)] backdrop-blur-lg border border-white/20 hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-300 mb-2">Confirmed Appointments</div>
            <div className="stat-value text-3xl font-bold text-white mb-2">{realtimeData.confirmedCount}</div>
            <div className="stat-detail text-xs text-gray-400">Waiting for service</div>
          </CardContent>
        </Card>

        <Card className="stat-card bg-gradient-to-br from-[rgba(103,194,58,0.3)] to-[rgba(103,194,58,0.1)] backdrop-blur-lg border border-white/20 hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-300 mb-2">Completed Today</div>
            <div className="stat-value text-3xl font-bold text-white mb-2">{realtimeData.completedTodayCount}</div>
            <div className="stat-detail text-xs text-gray-400">Service completed</div>
          </CardContent>
        </Card>

        <Card className="stat-card bg-gradient-to-br from-[rgba(230,162,60,0.3)] to-[rgba(230,162,60,0.1)] backdrop-blur-lg border border-white/20 hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-300 mb-2">Cancelled Today</div>
            <div className="stat-value text-3xl font-bold text-white mb-2">{realtimeData.cancelledTodayCount}</div>
            <div className="stat-detail text-xs text-gray-400">Service cancelled</div>
          </CardContent>
        </Card>

        <Card className="stat-card bg-gradient-to-br from-[rgba(156,136,255,0.3)] to-[rgba(156,136,255,0.1)] backdrop-blur-lg border border-white/20 hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-300 mb-2">Currently Waiting</div>
            <div className="stat-value text-3xl font-bold text-white mb-2">{realtimeData.currentWaitCount}</div>
            <div className="stat-detail text-xs text-gray-400">In waiting queue</div>
          </CardContent>
        </Card>
      </div>

      <div className="charts-row flex gap-5 mb-5">
        <Card className="chart-card flex-1 bg-white/5 backdrop-blur-lg border border-white/10">
          <CardContent className="p-4">
            <div className="h-[350px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                <p>Real-time Appointment Trend</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="chart-card w-1/3 bg-white/5 backdrop-blur-lg border border-white/10">
          <CardContent className="p-4">
            <div className="h-[350px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Gauge className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                <p>Completion Rate Gauge</p>
                <div className="text-3xl font-bold text-white mt-4">{completionRate.toFixed(1)}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="charts-row flex gap-5 mb-5">
        <Card className="chart-card w-1/3 bg-white/5 backdrop-blur-lg border border-white/10">
          <CardContent className="p-4">
            <div className="h-[350px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <PieChart className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                <p>Cancellation Rate Analysis</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="chart-card flex-1 bg-white/5 backdrop-blur-lg border border-white/10">
          <CardContent className="p-4">
            <div className="h-[350px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Monitor className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                <p>Appointment Time Distribution Heatmap</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="warning-card bg-white/5 backdrop-blur-lg border border-white/10">
        <CardHeader className="pb-3">
          <div className="card-header flex items-center gap-2">
            <TriangleAlert className="w-5 h-5 text-red-500" />
            <span className="font-semibold text-base text-white">Exception Indicator Alert</span>
          </div>
        </CardHeader>
        <CardContent>
          {warningList.length === 0 ? (
            <div className="no-warning flex flex-col items-center p-10 text-green-500">
              <CheckCircle className="w-10 h-10" />
              <span className="mt-2 text-base">No exceptions, system running normally</span>
            </div>
          ) : (
            <div className="warning-list p-2 flex flex-col gap-2">
              {warningList.map((warning) => (
                <div
                  key={warning.id}
                  className={`alert p-3 rounded-md border-l-4 ${
                    warning.level === 'danger'
                      ? 'bg-red-500/20 border-l-red-500'
                      : 'bg-amber-500/20 border-l-amber-500'
                  }`}
                >
                  <div className="alert-title font-semibold text-white mb-1">{warning.type}</div>
                  <div className="alert-message text-sm text-gray-300">
                    {warning.message} - {warning.time}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AppointmentMonitor;
