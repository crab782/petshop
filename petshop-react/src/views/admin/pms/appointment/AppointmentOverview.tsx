import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import { Download, RefreshCw, Calendar, TrendingUp, PieChart, BarChart3 } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';

interface OverviewData {
  totalAppointments: number;
  pendingConfirm: number;
  completed: number;
  cancelled: number;
  completionRate: number;
  cancellationRate: number;
  revenue: number;
}

interface TrendData {
  date: string;
  total: number;
  completed: number;
  cancelled: number;
  pending: number;
}

interface MerchantData {
  merchantName: string;
  totalAppointments: number;
}

const AppointmentOverview: React.FC = () => {
  const [overviewData, setOverviewData] = useState<OverviewData>({
    totalAppointments: 0,
    pendingConfirm: 0,
    completed: 0,
    cancelled: 0,
    completionRate: 0,
    cancellationRate: 0,
    revenue: 0,
  });

  const [dateRange, setDateRange] = useState<[string, string]>([
    new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    new Date().toISOString().split('T')[0],
  ]);

  const [timeUnit, setTimeUnit] = useState<'day' | 'week' | 'month'>('day');
  const [loading, setLoading] = useState(false);

  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  const formatCurrency = (amount: number): string => {
    return `¥${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  };

  const loadOverviewData = async () => {
    setLoading(true);
    try {
      const mockData: OverviewData = {
        totalAppointments: 12580,
        pendingConfirm: 320,
        completed: 11200,
        cancelled: 1060,
        completionRate: 89.1,
        cancellationRate: 8.4,
        revenue: 358960,
      };
      setOverviewData(mockData);
    } catch (error) {
      console.error('Failed to load overview data:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadOverviewDataRef = useRef(loadOverviewData)
  loadOverviewDataRef.current = loadOverviewData

  const refreshAllData = () => {
    loadOverviewDataRef.current();
  };

  const exportToExcel = () => {
    if (confirm('Are you sure you want to export the current data to Excel?')) {
      setTimeout(() => {
        alert('Export successful');
      }, 1000);
    }
  };

  useEffect(() => {
    loadOverviewDataRef.current();
  }, []);

  return (
    <div className="appointment-overview p-6 bg-gray-50 min-h-screen">
      <div className="page-header flex justify-between items-center mb-6">
        <div className="header-left">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Appointment Data Summary</h2>
          <p className="text-sm text-gray-500">PMS System - Global Appointment Data Overview and Analysis</p>
        </div>
        <div className="header-right flex items-center gap-2">
          <input
            type="date"
            value={dateRange[0]}
            onChange={(e) => setDateRange([e.target.value, dateRange[1]])}
            disabled={loading}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
          <span className="text-gray-500">to</span>
          <input
            type="date"
            value={dateRange[1]}
            onChange={(e) => setDateRange([dateRange[0], e.target.value])}
            disabled={loading}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
          <Select value={timeUnit} onValueChange={(v) => setTimeUnit(v as 'day' | 'week' | 'month')}>
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Time Unit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="default" disabled={loading} onClick={refreshAllData} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
          <Button variant="outline" onClick={exportToExcel} className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      <div className="stats-row grid grid-cols-4 gap-5 mb-5">
        <Card className="stat-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5 flex items-center">
            <div className="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-purple-500 to-purple-700 text-white">
              <Calendar className="w-10 h-10" />
            </div>
            <div className="stat-content flex-1">
              <div className="stat-title text-sm text-gray-500 mb-2">Total Appointments</div>
              <div className="stat-value text-3xl font-bold text-gray-900 mb-2">{formatNumber(overviewData.totalAppointments)}</div>
              <div className="stat-detail flex gap-4 text-xs text-gray-500">
                <span>Pending: {formatNumber(overviewData.pendingConfirm)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5 flex items-center">
            <div className="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-green-400 to-cyan-500 text-white">
              <TrendingUp className="w-10 h-10" />
            </div>
            <div className="stat-content flex-1">
              <div className="stat-title text-sm text-gray-500 mb-2">Completed</div>
              <div className="stat-value text-3xl font-bold text-gray-900 mb-2">{formatNumber(overviewData.completed)}</div>
              <div className="stat-detail flex gap-4 text-xs text-gray-500">
                <span>Rate: {overviewData.completionRate.toFixed(2)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5 flex items-center">
            <div className="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-pink-400 to-red-500 text-white">
              <PieChart className="w-10 h-10" />
            </div>
            <div className="stat-content flex-1">
              <div className="stat-title text-sm text-gray-500 mb-2">Cancelled</div>
              <div className="stat-value text-3xl font-bold text-gray-900 mb-2">{formatNumber(overviewData.cancelled)}</div>
              <div className="stat-detail flex gap-4 text-xs text-gray-500">
                <span>Rate: {overviewData.cancellationRate.toFixed(2)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5 flex items-center">
            <div className="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-blue-400 to-cyan-300 text-white">
              <BarChart3 className="w-10 h-10" />
            </div>
            <div className="stat-content flex-1">
              <div className="stat-title text-sm text-gray-500 mb-2">Total Revenue</div>
              <div className="stat-value text-3xl font-bold text-gray-900 mb-2">{formatCurrency(overviewData.revenue)}</div>
              <div className="stat-detail flex gap-4 text-xs text-gray-500">
                <span>Within the period</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-md mb-5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <TrendingUp className="w-5 h-5" />
            Appointment Trend Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center text-gray-500">
            <div className="text-center">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>Chart visualization would be rendered here</p>
              <p className="text-sm text-gray-400 mt-2">Integrate with charting library like Recharts or ECharts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="charts-row grid grid-cols-2 gap-5 mb-5">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <PieChart className="w-5 h-5" />
              Appointment Type Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] flex items-center justify-center text-gray-500">
              <div className="text-center">
                <PieChart className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Pie chart would be rendered here</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <BarChart3 className="w-5 h-5" />
              Merchant Appointment Ranking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] flex items-center justify-center text-gray-500">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Bar chart would be rendered here</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AppointmentOverview;
