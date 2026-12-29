import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Database, AlertTriangle, Shield, Activity } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface DataSecurity {
  id: number;
  dataType: 'customer' | 'transaction' | 'merchant' | 'system';
  dataName: string;
  sensitivity: 'public' | 'internal' | 'confidential' | 'restricted';
  accessCount: number;
  lastAccess: string;
  status: 'secure' | 'warning' | 'breach';
  encryption: boolean;
  backupStatus: 'current' | 'outdated' | 'failed';
}

const DataSecurity: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataList, setDataList] = useState<DataSecurity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentData, setCurrentData] = useState<DataSecurity | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalData: 0, secureCount: 0, warningCount: 0, breachCount: 0 });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { secure: 'default', warning: 'secondary', breach: 'destructive' };
    return variants[status] || 'default';
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const mockData: DataSecurity[] = [
        { id: 1, dataType: 'customer', dataName: 'Customer PII Database', sensitivity: 'restricted', accessCount: 1520, lastAccess: new Date().toLocaleString(), status: 'secure', encryption: true, backupStatus: 'current' },
        { id: 2, dataType: 'transaction', dataName: 'Payment Records', sensitivity: 'confidential', accessCount: 890, lastAccess: new Date().toLocaleString(), status: 'secure', encryption: true, backupStatus: 'current' },
        { id: 3, dataType: 'merchant', dataName: 'Merchant Financial Data', sensitivity: 'confidential', accessCount: 456, lastAccess: new Date().toLocaleString(), status: 'warning', encryption: true, backupStatus: 'outdated' },
      ];
      setDataList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalData: 48, secureCount: 42, warningCount: 5, breachCount: 1 });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadDataRef = useRef(loadData)
  loadDataRef.current = loadData

  const handleViewDetail = (data: DataSecurity) => { setCurrentData(data); setDialogVisible(true); };

  useEffect(() => { loadDataRef.current(); }, []);

  return (
    <div className="data-security p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><Database size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Data Assets</div><div className="text-2xl font-bold">{statistics.totalData}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><Shield size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Secure</div><div className="text-2xl font-bold text-green-500">{statistics.secureCount}</div></div>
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
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><Activity size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Breach</div><div className="text-2xl font-bold text-red-500">{statistics.breachCount}</div></div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2"><Label>Keyword Search</Label><Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Enter keyword" className="w-48" /></div>
            <div className="flex gap-2">
              <Button onClick={loadData}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); loadDataRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Data Type</th>
                  <th className="px-4 py-3 text-left font-medium">Data Name</th>
                  <th className="px-4 py-3 text-left font-medium">Sensitivity</th>
                  <th className="px-4 py-3 text-left font-medium">Access Count</th>
                  <th className="px-4 py-3 text-left font-medium">Encryption</th>
                  <th className="px-4 py-3 text-left font-medium">Backup Status</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 dataList.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 dataList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.dataType}</Badge></td>
                    <td className="px-4 py-3">{item.dataName}</td>
                    <td className="px-4 py-3"><Badge variant={item.sensitivity === 'restricted' ? 'destructive' : item.sensitivity === 'confidential' ? 'default' : 'secondary'}>{item.sensitivity}</Badge></td>
                    <td className="px-4 py-3">{item.accessCount}</td>
                    <td className="px-4 py-3">{item.encryption ? <Badge variant="default">Encrypted</Badge> : <Badge variant="destructive">Not Encrypted</Badge>}</td>
                    <td className="px-4 py-3"><Badge variant={item.backupStatus === 'current' ? 'default' : 'destructive'}>{item.backupStatus}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={getStatusVariant(item.status)}>{item.status}</Badge></td>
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
          <DialogHeader><DialogTitle>Data Security Details</DialogTitle></DialogHeader>
          {currentData && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Data Type</Label><div><Badge variant="outline">{currentData.dataType}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Data Name</Label><div>{currentData.dataName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Sensitivity</Label><div><Badge variant={currentData.sensitivity === 'restricted' ? 'destructive' : 'default'}>{currentData.sensitivity}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Access Count</Label><div>{currentData.accessCount}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Last Access</Label><div>{currentData.lastAccess}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Encryption</Label><div>{currentData.encryption ? 'Yes' : 'No'}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Backup Status</Label><div><Badge variant={currentData.backupStatus === 'current' ? 'default' : 'destructive'}>{currentData.backupStatus}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentData.status)}>{currentData.status}</Badge></div></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DataSecurity;
