import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Shield, AlertTriangle, CheckCircle, Activity } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface SecurityEvent {
  id: number;
  eventType: 'login' | 'access' | 'modification' | 'attack' | 'other';
  eventName: string;
  userName: string;
  ipAddress: string;
  status: 'success' | 'failed' | 'blocked';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  createdAt: string;
}

const SecurityMonitor: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [eventList, setEventList] = useState<SecurityEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<SecurityEvent | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalEvents: 0, successCount: 0, failedCount: 0, blockedCount: 0 });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { success: 'default', failed: 'secondary', blocked: 'destructive' };
    return variants[status] || 'default';
  };

  const loadEvents = async () => {
    setLoading(true);
    try {
      const mockData: SecurityEvent[] = [
        { id: 1, eventType: 'login', eventName: 'User Login', userName: 'admin@example.com', ipAddress: '192.168.1.1', status: 'success', riskLevel: 'low', description: 'Successful login', createdAt: new Date().toLocaleString() },
        { id: 2, eventType: 'attack', eventName: 'SQL Injection Attempt', userName: 'unknown', ipAddress: '10.0.0.1', status: 'blocked', riskLevel: 'critical', description: 'SQL injection attempt detected and blocked', createdAt: new Date().toLocaleString() },
        { id: 3, eventType: 'access', eventName: 'Unauthorized Access', userName: 'user@example.com', ipAddress: '192.168.1.2', status: 'failed', riskLevel: 'high', description: 'Attempted access to restricted resource', createdAt: new Date().toLocaleString() },
      ];
      setEventList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalEvents: 1256, successCount: 1180, failedCount: 45, blockedCount: 31 });
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadEventsRef = useRef(loadEvents)
  loadEventsRef.current = loadEvents

  const handleViewDetail = (event: SecurityEvent) => { setCurrentEvent(event); setDialogVisible(true); };

  useEffect(() => { loadEventsRef.current(); }, []);

  return (
    <div className="security-monitor p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><Shield size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Events</div><div className="text-2xl font-bold">{statistics.totalEvents}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><CheckCircle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Success</div><div className="text-2xl font-bold text-green-500">{statistics.successCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"><Activity size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Failed</div><div className="text-2xl font-bold text-amber-500">{statistics.failedCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Blocked</div><div className="text-2xl font-bold text-red-500">{statistics.blockedCount}</div></div>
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
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadEvents}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadEventsRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Event Type</th>
                  <th className="px-4 py-3 text-left font-medium">Event Name</th>
                  <th className="px-4 py-3 text-left font-medium">User</th>
                  <th className="px-4 py-3 text-left font-medium">IP Address</th>
                  <th className="px-4 py-3 text-left font-medium">Risk Level</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 eventList.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 eventList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.eventType}</Badge></td>
                    <td className="px-4 py-3">{item.eventName}</td>
                    <td className="px-4 py-3">{item.userName}</td>
                    <td className="px-4 py-3">{item.ipAddress}</td>
                    <td className="px-4 py-3"><Badge variant={item.riskLevel === 'critical' ? 'destructive' : item.riskLevel === 'high' ? 'default' : 'secondary'}>{item.riskLevel}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={getStatusVariant(item.status)}>{item.status}</Badge></td>
                    <td className="px-4 py-3">{item.createdAt}</td>
                    <td className="px-4 py-3"><Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}><Eye className="h-4 w-4" /></Button></td>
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
          <DialogHeader><DialogTitle>Security Event Details</DialogTitle></DialogHeader>
          {currentEvent && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Event Type</Label><div><Badge variant="outline">{currentEvent.eventType}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Event Name</Label><div>{currentEvent.eventName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">User</Label><div>{currentEvent.userName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">IP Address</Label><div>{currentEvent.ipAddress}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Risk Level</Label><div><Badge variant={currentEvent.riskLevel === 'critical' ? 'destructive' : 'default'}>{currentEvent.riskLevel}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentEvent.status)}>{currentEvent.status}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Created At</Label><div>{currentEvent.createdAt}</div></div>
              <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Description</Label><div>{currentEvent.description}</div></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SecurityMonitor;
