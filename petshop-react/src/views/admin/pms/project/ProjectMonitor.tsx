import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Server,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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

interface ProjectMonitor {
  id: number;
  projectName: string;
  merchantName: string;
  status: 'active' | 'inactive' | 'maintenance';
  health: 'healthy' | 'warning' | 'critical';
  uptime: number;
  responseTime: number;
  lastCheckTime: string;
  monitorUrl?: string;
  checkInterval?: number;
  metrics?: Record<string, string>;
  alerts?: Array<{ id: number; message: string; time: string }>;
}

const ProjectMonitorPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [monitorList, setMonitorList] = useState<ProjectMonitor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [healthFilter, setHealthFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentMonitor, setCurrentMonitor] = useState<ProjectMonitor | null>(null);

  const [summary, setSummary] = useState({
    totalProjects: 0,
    healthyCount: 0,
    warningCount: 0,
    criticalCount: 0,
    avgUptime: 0,
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const filteredList = useMemo(() => {
    let result = monitorList;

    if (statusFilter) {
      result = result.filter((item) => item.status === statusFilter);
    }

    if (healthFilter) {
      result = result.filter((item) => item.health === healthFilter);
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
  }, [monitorList, statusFilter, healthFilter, searchQuery]);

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
    setHealthFilter('');
    loadMonitorsRef.current();
  };

  const handleViewDetail = (monitor: ProjectMonitor) => {
    setCurrentMonitor(monitor);
    setDialogVisible(true);
  };

  const loadMonitors = async () => {
    setLoading(true);
    try {
      const mockData: ProjectMonitor[] = [
        {
          id: 1,
          projectName: 'Summer Pet Grooming Festival',
          merchantName: 'Happy Pet Shop',
          status: 'active',
          health: 'healthy',
          uptime: 99.9,
          responseTime: 120,
          lastCheckTime: new Date().toLocaleString(),
          monitorUrl: 'https://api.example.com/monitor/1',
          checkInterval: 60,
          metrics: { cpu: '25%', memory: '45%', requests: '1200/min' },
        },
        {
          id: 2,
          projectName: 'Pet Health Check Month',
          merchantName: 'Pet Care Center',
          status: 'active',
          health: 'warning',
          uptime: 95.5,
          responseTime: 350,
          lastCheckTime: new Date().toLocaleString(),
          alerts: [{ id: 1, message: 'Response time above threshold', time: '10 mins ago' }],
        },
        {
          id: 3,
          projectName: 'Pet Store Partnership Program',
          merchantName: 'Pet Paradise',
          status: 'maintenance',
          health: 'critical',
          uptime: 78.2,
          responseTime: 1200,
          lastCheckTime: new Date().toLocaleString(),
          alerts: [
            { id: 1, message: 'Service unavailable', time: '30 mins ago' },
            { id: 2, message: 'High error rate detected', time: '45 mins ago' },
          ],
        },
        {
          id: 4,
          projectName: 'New Year Pet Party',
          merchantName: 'Happy Pet Shop',
          status: 'inactive',
          health: 'healthy',
          uptime: 100,
          responseTime: 0,
          lastCheckTime: new Date(Date.now() - 86400000).toLocaleString(),
        },
      ];
      setMonitorList(mockData);
      setTotal(mockData.length);
      loadSummary();
    } catch (error) {
      console.error('Error loading monitors:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadMonitorsRef = useRef(loadMonitors)
  loadMonitorsRef.current = loadMonitors

  const loadSummary = async () => {
    try {
      setSummary({
        totalProjects: 24,
        healthyCount: 18,
        warningCount: 4,
        criticalCount: 2,
        avgUptime: 96.8,
      });
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default',
      inactive: 'secondary',
      maintenance: 'outline',
    };
    return variants[status] || 'outline';
  };

  const getStatusText = (status: string): string => {
    const texts: Record<string, string> = {
      active: 'Running',
      inactive: 'Stopped',
      maintenance: 'Maintenance',
    };
    return texts[status] || status;
  };

  const getHealthBadgeVariant = (health: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      healthy: 'default',
      warning: 'secondary',
      critical: 'destructive',
    };
    return variants[health] || 'default';
  };

  const getHealthText = (health: string): string => {
    const texts: Record<string, string> = {
      healthy: 'Healthy',
      warning: 'Warning',
      critical: 'Critical',
    };
    return texts[health] || health;
  };

  const getUptimeColor = (uptime: number): string => {
    if (uptime >= 99) return 'text-green-500';
    if (uptime >= 95) return 'text-amber-500';
    return 'text-red-500';
  };

  useEffect(() => {
    loadMonitorsRef.current();
  }, []);

  return (
    <div className="project-monitor p-5">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
        <a href="#/pms/dashboard" className="hover:text-foreground">PMS Home</a>
        <span>/</span>
        <span>Project Management</span>
        <span>/</span>
        <span className="text-foreground font-medium">Project Monitor</span>
      </nav>

      <div className="grid grid-cols-5 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <Server size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Monitored Projects</div>
              <div className="text-2xl font-bold">{summary.totalProjects}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <CheckCircle size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Healthy</div>
              <div className="text-2xl font-bold text-green-500">{summary.healthyCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
              <AlertTriangle size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Warning</div>
              <div className="text-2xl font-bold text-amber-500">{summary.warningCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0">
              <Activity size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Critical</div>
              <div className="text-2xl font-bold text-red-500">{summary.criticalCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <TrendingUp size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Avg Uptime</div>
              <div className="text-2xl font-bold">{summary.avgUptime}%</div>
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
              <Label className="whitespace-nowrap">Running Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="active">Running</SelectItem>
                  <SelectItem value="inactive">Stopped</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Label className="whitespace-nowrap">Health Status</Label>
              <Select value={healthFilter} onValueChange={setHealthFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="healthy">Healthy</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">Monitor ID</th>
                  <th className="px-4 py-3 text-left font-medium">Project Name</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant Name</th>
                  <th className="px-4 py-3 text-left font-medium">Running Status</th>
                  <th className="px-4 py-3 text-left font-medium">Health Status</th>
                  <th className="px-4 py-3 text-left font-medium">Uptime</th>
                  <th className="px-4 py-3 text-left font-medium">Response Time</th>
                  <th className="px-4 py-3 text-left font-medium">Last Check</th>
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
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadgeVariant(item.status)}>
                          {getStatusText(item.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getHealthBadgeVariant(item.health)}>
                          {getHealthText(item.health)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${item.uptime >= 99 ? 'bg-green-500' : item.uptime >= 95 ? 'bg-amber-500' : 'bg-red-500'}`}
                              style={{ width: `${Math.min(item.uptime, 100)}%` }}
                            />
                          </div>
                          <span className={`text-sm font-bold ${getUptimeColor(item.uptime)}`}>{item.uptime}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{item.responseTime}ms</td>
                      <td className="px-4 py-3">{item.lastCheckTime}</td>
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
            <DialogTitle>Monitor Details</DialogTitle>
          </DialogHeader>
          {currentMonitor && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Monitor ID</Label>
                <div>{currentMonitor.id}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Project Name</Label>
                <div>{currentMonitor.projectName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Merchant Name</Label>
                <div>{currentMonitor.merchantName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Running Status</Label>
                <div>
                  <Badge variant={getStatusBadgeVariant(currentMonitor.status)}>
                    {getStatusText(currentMonitor.status)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Health Status</Label>
                <div>
                  <Badge variant={getHealthBadgeVariant(currentMonitor.health)}>
                    {getHealthText(currentMonitor.health)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Uptime</Label>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${currentMonitor.uptime >= 99 ? 'bg-green-500' : currentMonitor.uptime >= 95 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(currentMonitor.uptime, 100)}%` }}
                    />
                  </div>
                  <span className={`font-bold ${getUptimeColor(currentMonitor.uptime)}`}>{currentMonitor.uptime}%</span>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Response Time</Label>
                <div>{currentMonitor.responseTime}ms</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Last Check</Label>
                <div>{currentMonitor.lastCheckTime}</div>
              </div>
              {currentMonitor.monitorUrl && (
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Monitor URL</Label>
                  <div>{currentMonitor.monitorUrl}</div>
                </div>
              )}
              {currentMonitor.checkInterval && (
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Check Interval</Label>
                  <div>{currentMonitor.checkInterval} seconds</div>
                </div>
              )}
              {currentMonitor.metrics && (
                <div className="space-y-1 col-span-2">
                  <Label className="text-muted-foreground">Performance Metrics</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(currentMonitor.metrics).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span>{key}:</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {currentMonitor.alerts && currentMonitor.alerts.length > 0 && (
                <div className="space-y-1 col-span-2">
                  <Label className="text-muted-foreground">Alert Records</Label>
                  <div className="space-y-2">
                    {currentMonitor.alerts.map((alert) => (
                      <div key={alert.id} className="p-2 bg-muted/50 rounded text-sm">
                        <div className="flex justify-between">
                          <span>{alert.message}</span>
                          <span className="text-muted-foreground">{alert.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectMonitorPage;
