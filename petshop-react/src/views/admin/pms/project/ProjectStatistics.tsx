import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Calendar,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  Input,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface ProjectStatistics {
  id: number;
  projectName: string;
  merchantName: string;
  revenue: number;
  orderCount: number;
  completionRate: number;
  status: string;
  statisticsTime: string;
  period: string;
  yearOverYear: number;
  details?: string;
}

const ProjectStatisticsPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [statisticsList, setStatisticsList] = useState<ProjectStatistics[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [periodFilter, setPeriodFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentStatistics, setCurrentStatistics] = useState<ProjectStatistics | null>(null);

  const [summary, setSummary] = useState({
    totalProjects: 0,
    totalRevenue: 0,
    totalOrders: 0,
    avgCompletionRate: 0,
    growthRate: 0,
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const filteredList = useMemo(() => {
    let result = statisticsList;

    if (statusFilter) {
      result = result.filter((item) => item.status === statusFilter);
    }

    if (periodFilter) {
      result = result.filter((item) => item.period === periodFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.projectName?.toLowerCase().includes(query) ||
          item.merchantName?.toLowerCase().includes(query)
      );
    }

    return result;
  }, [statisticsList, statusFilter, periodFilter, searchQuery]);

  const paginatedList = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return filteredList.slice(start, end);
  }, [filteredList, page, pageSize]);

  const handleSearch = () => {
    setPage(1);
    setTotal(filteredList.length);
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('');
    setPeriodFilter('');
    loadStatisticsRef.current();
  };

  const handleViewDetail = (statistics: ProjectStatistics) => {
    setCurrentStatistics(statistics);
    setDialogVisible(true);
  };

  const loadStatistics = async () => {
    setLoading(true);
    try {
      const mockData: ProjectStatistics[] = [
        {
          id: 1,
          projectName: 'Summer Pet Grooming Festival',
          merchantName: 'Happy Pet Shop',
          revenue: 125000,
          orderCount: 450,
          completionRate: 85,
          status: 'active',
          statisticsTime: new Date().toLocaleString(),
          period: 'monthly',
          yearOverYear: 15.5,
          details: 'Strong performance in grooming services, with weekend bookings up 40%',
        },
        {
          id: 2,
          projectName: 'Pet Health Check Month',
          merchantName: 'Pet Care Center',
          revenue: 85000,
          orderCount: 320,
          completionRate: 72,
          status: 'active',
          statisticsTime: new Date().toLocaleString(),
          period: 'monthly',
          yearOverYear: 8.2,
        },
        {
          id: 3,
          projectName: 'Pet Store Partnership Program',
          merchantName: 'Pet Paradise',
          revenue: 250000,
          orderCount: 890,
          completionRate: 92,
          status: 'active',
          statisticsTime: new Date().toLocaleString(),
          period: 'yearly',
          yearOverYear: 25.8,
        },
        {
          id: 4,
          projectName: 'New Year Pet Party',
          merchantName: 'Happy Pet Shop',
          revenue: 35000,
          orderCount: 150,
          completionRate: 100,
          status: 'completed',
          statisticsTime: new Date(Date.now() - 86400000 * 30).toLocaleString(),
          period: 'daily',
          yearOverYear: -5.2,
        },
      ];
      setStatisticsList(mockData);
      setTotal(mockData.length);
      loadSummary();
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadStatisticsRef = useRef(loadStatistics)
  loadStatisticsRef.current = loadStatistics

  const loadSummary = async () => {
    try {
      setSummary({
        totalProjects: 48,
        totalRevenue: 1250000,
        totalOrders: 3560,
        avgCompletionRate: 82.5,
        growthRate: 18.5,
      });
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      active: 'default',
      completed: 'secondary',
      cancelled: 'destructive',
    };
    return variants[status] || 'default';
  };

  const getStatusText = (status: string): string => {
    const texts: Record<string, string> = {
      active: 'Ongoing',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return texts[status] || status;
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  useEffect(() => {
    loadStatisticsRef.current();
  }, []);

  return (
    <div className="project-statistics p-5">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
        <a href="#/pms/dashboard" className="hover:text-foreground">PMS Home</a>
        <span>/</span>
        <span>Project Management</span>
        <span>/</span>
        <span className="text-foreground font-medium">Project Statistics</span>
      </nav>

      <div className="grid grid-cols-5 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <BarChart3 size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Projects</div>
              <div className="text-2xl font-bold">{summary.totalProjects}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <DollarSign size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Revenue</div>
              <div className="text-xl font-bold text-green-500">{formatCurrency(summary.totalRevenue)}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <Users size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Orders</div>
              <div className="text-2xl font-bold">{summary.totalOrders}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
              <Calendar size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Avg Completion Rate</div>
              <div className="text-2xl font-bold">{summary.avgCompletionRate}%</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
              <TrendingUp size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Growth Rate</div>
              <div className="text-2xl font-bold">{summary.growthRate}%</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="search-card mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Label className="whitespace-nowrap">Keyword Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter project or merchant name"
                  className="w-64 pl-9"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Label className="whitespace-nowrap">Statistics Period</Label>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Label className="whitespace-nowrap">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="active">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="table-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Statistics ID</th>
                  <th className="px-4 py-3 text-left font-medium">Project Name</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant Name</th>
                  <th className="px-4 py-3 text-left font-medium">Revenue</th>
                  <th className="px-4 py-3 text-left font-medium">Order Count</th>
                  <th className="px-4 py-3 text-left font-medium">Completion Rate</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Statistics Time</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      Loading...
                    </td>
                  </tr>
                ) : paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      No data available
                    </td>
                  </tr>
                ) : (
                  paginatedList.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3 font-medium">{item.projectName}</td>
                      <td className="px-4 py-3">{item.merchantName}</td>
                      <td className="px-4 py-3 text-green-500 font-bold">{formatCurrency(item.revenue)}</td>
                      <td className="px-4 py-3">{item.orderCount}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${item.completionRate >= 80 ? 'bg-green-500' : item.completionRate >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                              style={{ width: `${item.completionRate}%` }}
                            />
                          </div>
                          <span className="text-sm">{item.completionRate}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadgeVariant(item.status)}>
                          {getStatusText(item.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">{item.statisticsTime}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => handleViewDetail(item)}>
                          <Eye className="h-4 w-4 mr-1" />
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t">
            <div className="text-sm text-muted-foreground">Total {total} records</div>
            <div className="flex items-center gap-2">
              <Select value={String(pageSize)} onValueChange={(v) => setPage(Number(v))}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground">per page</span>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= Math.ceil(total / pageSize)}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Statistics Details</DialogTitle>
          </DialogHeader>
          {currentStatistics && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Statistics ID</Label>
                <div>{currentStatistics.id}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Project Name</Label>
                <div>{currentStatistics.projectName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Merchant Name</Label>
                <div>{currentStatistics.merchantName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Revenue</Label>
                <div className="text-green-500 font-bold text-lg">{formatCurrency(currentStatistics.revenue)}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Order Count</Label>
                <div>{currentStatistics.orderCount}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Completion Rate</Label>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${currentStatistics.completionRate >= 80 ? 'bg-green-500' : currentStatistics.completionRate >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${currentStatistics.completionRate}%` }}
                    />
                  </div>
                  <span>{currentStatistics.completionRate}%</span>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Status</Label>
                <div>
                  <Badge variant={getStatusBadgeVariant(currentStatistics.status)}>
                    {getStatusText(currentStatistics.status)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Statistics Time</Label>
                <div>{currentStatistics.statisticsTime}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Statistics Period</Label>
                <div>{currentStatistics.period}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Year-over-Year Change</Label>
                <div className="flex items-center gap-1">
                  {currentStatistics.yearOverYear > 0 ? (
                    <TrendingUp size={16} className="text-green-500" />
                  ) : (
                    <TrendingDown size={16} className="text-red-500" />
                  )}
                  <span className={currentStatistics.yearOverYear >= 0 ? 'text-green-500' : 'text-red-500'}>
                    {currentStatistics.yearOverYear}%
                  </span>
                </div>
              </div>
              {currentStatistics.details && (
                <div className="space-y-1 col-span-2">
                  <Label className="text-muted-foreground">Details</Label>
                  <div className="whitespace-pre-wrap">{currentStatistics.details}</div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectStatisticsPage;
