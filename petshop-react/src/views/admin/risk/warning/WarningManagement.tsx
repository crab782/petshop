import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Bell, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface WarningRecord {
  id: number;
  warningType: 'system' | 'business' | 'security' | 'compliance';
  warningTitle: string;
  source: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  status: 'unread' | 'read' | 'handled' | 'ignored';
  message: string;
  createdAt: string;
  handledAt?: string;
  handler?: string;
}

const WarningManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [warningList, setWarningList] = useState<WarningRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentWarning, setCurrentWarning] = useState<WarningRecord | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalWarnings: 0, unreadCount: 0, handledCount: 0, criticalCount: 0 });

  const getSeverityVariant = (severity: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { info: 'secondary', warning: 'default', error: 'destructive', critical: 'destructive' };
    return variants[severity] || 'default';
  };

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { unread: 'destructive', read: 'secondary', handled: 'default', ignored: 'secondary' };
    return variants[status] || 'default';
  };

  const loadWarnings = async () => {
    setLoading(true);
    try {
      const mockData: WarningRecord[] = [
        { id: 1, warningType: 'security', warningTitle: 'Multiple Failed Login Attempts', source: 'Security System', severity: 'critical', status: 'unread', message: 'Detected 5 failed login attempts from IP 192.168.1.1', createdAt: new Date().toLocaleString() },
        { id: 2, warningType: 'business', warningTitle: 'Order Anomaly Detected', source: 'Order System', severity: 'warning', status: 'handled', message: 'Unusual order pattern detected for merchant Happy Pet Shop', createdAt: new Date(Date.now() - 3600000).toLocaleString(), handledAt: new Date().toLocaleString(), handler: 'Admin' },
        { id: 3, warningType: 'system', warningTitle: 'Server Resource Warning', source: 'Monitoring System', severity: 'warning', status: 'read', message: 'CPU usage above 80% for more than 10 minutes', createdAt: new Date(Date.now() - 7200000).toLocaleString() },
      ];
      setWarningList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalWarnings: 156, unreadCount: 23, handledCount: 120, criticalCount: 8 });
    } catch (error) {
      console.error('Error loading warnings:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadWarningsRef = useRef(loadWarnings)
  loadWarningsRef.current = loadWarnings

  const handleViewDetail = (warning: WarningRecord) => { setCurrentWarning(warning); setDialogVisible(true); };
  const handleMarkRead = (warning: WarningRecord) => { console.log('Marking as read:', warning.id); loadWarningsRef.current(); };
  const handleIgnore = (warning: WarningRecord) => { if (!confirm('Ignore this warning?')) return; console.log('Ignoring:', warning.id); loadWarningsRef.current(); };

  useEffect(() => { loadWarningsRef.current(); }, []);

  return (
    <div className="warning-management p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><Bell size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Warnings</div><div className="text-2xl font-bold">{statistics.totalWarnings}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Unread</div><div className="text-2xl font-bold text-red-500">{statistics.unreadCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><CheckCircle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Handled</div><div className="text-2xl font-bold text-green-500">{statistics.handledCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Critical</div><div className="text-2xl font-bold text-amber-500">{statistics.criticalCount}</div></div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2"><Label>Keyword Search</Label><Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Enter keyword" className="w-48" /></div>
            <div className="flex items-center gap-2"><Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="unread">Unread</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                  <SelectItem value="handled">Handled</SelectItem>
                  <SelectItem value="ignored">Ignored</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadWarnings}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadWarningsRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Source</th>
                  <th className="px-4 py-3 text-left font-medium">Severity</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 warningList.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 warningList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.warningType}</Badge></td>
                    <td className="px-4 py-3 font-medium">{item.warningTitle}</td>
                    <td className="px-4 py-3">{item.source}</td>
                    <td className="px-4 py-3"><Badge variant={getSeverityVariant(item.severity)}>{item.severity}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={getStatusVariant(item.status)}>{item.status}</Badge></td>
                    <td className="px-4 py-3">{item.createdAt}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}><Eye className="h-4 w-4" /></Button>
                        {item.status === 'unread' && <Button size="sm" variant="ghost" onClick={() => handleMarkRead(item)}><CheckCircle className="h-4 w-4 text-green-500" /></Button>}
                        {item.status !== 'ignored' && item.status !== 'handled' && <Button size="sm" variant="ghost" onClick={() => handleIgnore(item)}><AlertTriangle className="h-4 w-4 text-amber-500" /></Button>}
                      </div>
                    </td>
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
          <DialogHeader><DialogTitle>Warning Details</DialogTitle></DialogHeader>
          {currentWarning && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Warning Type</Label><div><Badge variant="outline">{currentWarning.warningType}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Title</Label><div>{currentWarning.warningTitle}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Source</Label><div>{currentWarning.source}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Severity</Label><div><Badge variant={getSeverityVariant(currentWarning.severity)}>{currentWarning.severity}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentWarning.status)}>{currentWarning.status}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Created At</Label><div>{currentWarning.createdAt}</div></div>
              {currentWarning.handler && <div className="space-y-1"><Label className="text-muted-foreground">Handler</Label><div>{currentWarning.handler}</div></div>}
              {currentWarning.handledAt && <div className="space-y-1"><Label className="text-muted-foreground">Handled At</Label><div>{currentWarning.handledAt}</div></div>}
              <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Message</Label><div>{currentWarning.message}</div></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WarningManagement;
