import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Activity, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface QualityMonitor {
  id: number;
  serviceName: string;
  merchantName: string;
  qualityScore: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  lastCheckTime: string;
  issues: string[];
  trend: 'up' | 'down' | 'stable';
}

const ServiceQualityMonitor: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [monitorList, setMonitorList] = useState<QualityMonitor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentMonitor, setCurrentMonitor] = useState<QualityMonitor | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const [statistics, setStatistics] = useState({ totalServices: 0, excellentCount: 0, warningCount: 0, criticalCount: 0 });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { excellent: 'default', good: 'secondary', warning: 'secondary', critical: 'destructive' };
    return variants[status] || 'default';
  };

  const loadMonitors = async () => {
    setLoading(true);
    try {
      const mockData: QualityMonitor[] = [
        { id: 1, serviceName: 'Pet Grooming', merchantName: 'Happy Pet Shop', qualityScore: 95, status: 'excellent', lastCheckTime: new Date().toLocaleString(), issues: [], trend: 'up' },
        { id: 2, serviceName: 'Veterinary Checkup', merchantName: 'Pet Care Center', qualityScore: 72, status: 'warning', lastCheckTime: new Date().toLocaleString(), issues: ['Response time slow', 'Documentation incomplete'], trend: 'down' },
        { id: 3, serviceName: 'Pet Boarding', merchantName: 'Pet Paradise', qualityScore: 45, status: 'critical', lastCheckTime: new Date().toLocaleString(), issues: ['Safety violation', 'Hygiene issue', 'Staff shortage'], trend: 'down' },
      ];
      setMonitorList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalServices: 156, excellentCount: 98, warningCount: 35, criticalCount: 12 });
    } catch (error) {
      console.error('Error loading monitors:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadMonitorsRef = useRef(loadMonitors)
  loadMonitorsRef.current = loadMonitors

  useEffect(() => { loadMonitorsRef.current(); }, []);

  return (
    <div className="service-quality-monitor p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><Activity size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Services</div><div className="text-2xl font-bold">{statistics.totalServices}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><CheckCircle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Excellent</div><div className="text-2xl font-bold text-green-500">{statistics.excellentCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Warning</div><div className="text-2xl font-bold text-amber-500">{statistics.warningCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Critical</div><div className="text-2xl font-bold text-red-500">{statistics.criticalCount}</div></div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2"><Label>Keyword Search</Label><Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Enter service name" className="w-48" /></div>
            <div className="flex items-center gap-2"><Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="excellent">Excellent</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadMonitors}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadMonitorsRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">ID</th>
                  <th className="px-4 py-3 text-left font-medium">Service Name</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant</th>
                  <th className="px-4 py-3 text-left font-medium">Quality Score</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Issues</th>
                  <th className="px-4 py-3 text-left font-medium">Trend</th>
                  <th className="px-4 py-3 text-left font-medium">Last Check</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 monitorList.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 monitorList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3 font-medium">{item.serviceName}</td>
                    <td className="px-4 py-3">{item.merchantName}</td>
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden"><div className={`h-full ${item.qualityScore >= 80 ? 'bg-green-500' : item.qualityScore >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${item.qualityScore}%` }} /></div><span className="font-bold">{item.qualityScore}</span></div></td>
                    <td className="px-4 py-3"><Badge variant={getStatusVariant(item.status)}>{item.status}</Badge></td>
                    <td className="px-4 py-3">{item.issues.length > 0 ? <span className="text-red-500">{item.issues.length} issues</span> : <span className="text-green-500">No issues</span>}</td>
                    <td className="px-4 py-3">{item.trend === 'up' ? <TrendingUp size={16} className="text-green-500" /> : item.trend === 'down' ? <TrendingUp size={16} className="text-red-500 rotate-180" /> : '—'}</td>
                    <td className="px-4 py-3">{item.lastCheckTime}</td>
                    <td className="px-4 py-3"><Button size="sm" variant="ghost" onClick={() => { setCurrentMonitor(item); setDialogVisible(true); }}><Eye className="h-4 w-4" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <div className="text-sm text-muted-foreground">Total {total} records</div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm">{page}</span>
              <Button size="sm" variant="outline" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Quality Monitor Details</DialogTitle></DialogHeader>
          {currentMonitor && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Service Name</Label><div>{currentMonitor.serviceName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Merchant</Label><div>{currentMonitor.merchantName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Quality Score</Label><div className="font-bold text-lg">{currentMonitor.qualityScore}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentMonitor.status)}>{currentMonitor.status}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Last Check</Label><div>{currentMonitor.lastCheckTime}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Trend</Label><div>{currentMonitor.trend}</div></div>
              {currentMonitor.issues.length > 0 && (
                <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Issues</Label><ul className="list-disc list-inside">{currentMonitor.issues.map((issue, i) => <li key={i} className="text-red-500">{issue}</li>)}</ul></div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceQualityMonitor;
