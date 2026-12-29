import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, AlertTriangle, Ban, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface Violation {
  id: number;
  serviceName: string;
  merchantName: string;
  violationType: string;
  description: string;
  severity: 'minor' | 'moderate' | 'serious' | 'critical';
  status: 'pending' | 'processing' | 'resolved' | 'appealed';
  penalty?: string;
  createdAt: string;
  resolvedAt?: string;
  handler?: string;
}

const ServiceViolation: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [violationList, setViolationList] = useState<Violation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentViolation, setCurrentViolation] = useState<Violation | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalViolations: 0, pendingCount: 0, resolvedCount: 0, criticalCount: 0 });

  const getSeverityVariant = (severity: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { minor: 'secondary', moderate: 'default', serious: 'default', critical: 'destructive' };
    return variants[severity] || 'default';
  };

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { pending: 'secondary', processing: 'default', resolved: 'default', appealed: 'destructive' };
    return variants[status] || 'default';
  };

  const loadViolations = async () => {
    setLoading(true);
    try {
      const mockData: Violation[] = [
        { id: 1, serviceName: 'Pet Grooming', merchantName: 'Happy Pet Shop', violationType: 'Service Quality', description: 'Customer complaint about poor grooming quality', severity: 'moderate', status: 'pending', createdAt: new Date().toLocaleString() },
        { id: 2, serviceName: 'Veterinary Checkup', merchantName: 'Pet Care Center', violationType: 'Safety Violation', description: 'Safety protocol not followed during procedure', severity: 'serious', status: 'processing', createdAt: new Date(Date.now() - 86400000).toLocaleString(), handler: 'Admin' },
        { id: 3, serviceName: 'Pet Boarding', merchantName: 'Pet Paradise', violationType: 'Hygiene Issue', description: 'Facility failed hygiene inspection', severity: 'critical', status: 'resolved', createdAt: new Date(Date.now() - 172800000).toLocaleString(), resolvedAt: new Date().toLocaleString(), handler: 'Admin', penalty: 'Suspended for 7 days' },
      ];
      setViolationList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalViolations: 45, pendingCount: 12, resolvedCount: 28, criticalCount: 5 });
    } catch (error) {
      console.error('Error loading violations:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadViolationsRef = useRef(loadViolations)
  loadViolationsRef.current = loadViolations

  const handleViewDetail = (violation: Violation) => { setCurrentViolation(violation); setDialogVisible(true); };

  useEffect(() => { loadViolationsRef.current(); }, []);

  return (
    <div className="service-violation p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Violations</div><div className="text-2xl font-bold">{statistics.totalViolations}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"><Clock size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Pending</div><div className="text-2xl font-bold text-amber-500">{statistics.pendingCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><CheckCircle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Resolved</div><div className="text-2xl font-bold text-green-500">{statistics.resolvedCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><Ban size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Critical</div><div className="text-2xl font-bold text-red-500">{statistics.criticalCount}</div></div>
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
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="appealed">Appealed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadViolations}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadViolationsRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Service</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant</th>
                  <th className="px-4 py-3 text-left font-medium">Violation Type</th>
                  <th className="px-4 py-3 text-left font-medium">Severity</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 violationList.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 violationList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3">{item.serviceName}</td>
                    <td className="px-4 py-3">{item.merchantName}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.violationType}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={getSeverityVariant(item.severity)}>{item.severity}</Badge></td>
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
          <DialogHeader><DialogTitle>Violation Details</DialogTitle></DialogHeader>
          {currentViolation && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Service</Label><div>{currentViolation.serviceName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Merchant</Label><div>{currentViolation.merchantName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Violation Type</Label><div><Badge variant="outline">{currentViolation.violationType}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Severity</Label><div><Badge variant={getSeverityVariant(currentViolation.severity)}>{currentViolation.severity}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentViolation.status)}>{currentViolation.status}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Created At</Label><div>{currentViolation.createdAt}</div></div>
              {currentViolation.handler && <div className="space-y-1"><Label className="text-muted-foreground">Handler</Label><div>{currentViolation.handler}</div></div>}
              {currentViolation.resolvedAt && <div className="space-y-1"><Label className="text-muted-foreground">Resolved At</Label><div>{currentViolation.resolvedAt}</div></div>}
              <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Description</Label><div>{currentViolation.description}</div></div>
              {currentViolation.penalty && <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Penalty</Label><div className="text-red-500">{currentViolation.penalty}</div></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceViolation;
