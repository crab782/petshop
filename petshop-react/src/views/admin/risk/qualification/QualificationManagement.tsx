import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Award, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface Qualification {
  id: number;
  merchantName: string;
  qualificationType: string;
  qualificationNo: string;
  issueDate: string;
  expiryDate: string;
  status: 'valid' | 'expiring' | 'expired' | 'revoked';
  verified: boolean;
  documentUrl?: string;
}

const QualificationManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [qualificationList, setQualificationList] = useState<Qualification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentQualification, setCurrentQualification] = useState<Qualification | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalQualifications: 0, validCount: 0, expiringCount: 0, expiredCount: 0 });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { valid: 'default', expiring: 'secondary', expired: 'destructive', revoked: 'destructive' };
    return variants[status] || 'default';
  };

  const loadQualifications = async () => {
    setLoading(true);
    try {
      const mockData: Qualification[] = [
        { id: 1, merchantName: 'Happy Pet Shop', qualificationType: 'Business License', qualificationNo: 'BL-2024-001', issueDate: '2024-01-01', expiryDate: '2025-01-01', status: 'valid', verified: true },
        { id: 2, merchantName: 'Pet Care Center', qualificationType: 'Veterinary License', qualificationNo: 'VL-2024-002', issueDate: '2024-02-01', expiryDate: '2024-06-01', status: 'expiring', verified: true },
        { id: 3, merchantName: 'Pet Paradise', qualificationType: 'Business License', qualificationNo: 'BL-2023-003', issueDate: '2023-01-01', expiryDate: '2024-01-01', status: 'expired', verified: false },
      ];
      setQualificationList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalQualifications: 156, validCount: 120, expiringCount: 25, expiredCount: 11 });
    } catch (error) {
      console.error('Error loading qualifications:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadQualificationsRef = useRef(loadQualifications)
  loadQualificationsRef.current = loadQualifications

  const handleViewDetail = (qualification: Qualification) => { setCurrentQualification(qualification); setDialogVisible(true); };

  useEffect(() => { loadQualificationsRef.current(); }, []);

  return (
    <div className="qualification-management p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><Award size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Qualifications</div><div className="text-2xl font-bold">{statistics.totalQualifications}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><CheckCircle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Valid</div><div className="text-2xl font-bold text-green-500">{statistics.validCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"><Clock size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Expiring</div><div className="text-2xl font-bold text-amber-500">{statistics.expiringCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Expired</div><div className="text-2xl font-bold text-red-500">{statistics.expiredCount}</div></div>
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
                  <SelectItem value="valid">Valid</SelectItem>
                  <SelectItem value="expiring">Expiring</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="revoked">Revoked</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadQualifications}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadQualificationsRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Merchant</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Qualification No</th>
                  <th className="px-4 py-3 text-left font-medium">Issue Date</th>
                  <th className="px-4 py-3 text-left font-medium">Expiry Date</th>
                  <th className="px-4 py-3 text-left font-medium">Verified</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 qualificationList.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 qualificationList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3">{item.merchantName}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.qualificationType}</Badge></td>
                    <td className="px-4 py-3">{item.qualificationNo}</td>
                    <td className="px-4 py-3">{item.issueDate}</td>
                    <td className="px-4 py-3">{item.expiryDate}</td>
                    <td className="px-4 py-3">{item.verified ? <Badge variant="default">Verified</Badge> : <Badge variant="secondary">Unverified</Badge>}</td>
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
          <DialogHeader><DialogTitle>Qualification Details</DialogTitle></DialogHeader>
          {currentQualification && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Merchant</Label><div>{currentQualification.merchantName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Type</Label><div><Badge variant="outline">{currentQualification.qualificationType}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Qualification No</Label><div>{currentQualification.qualificationNo}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Issue Date</Label><div>{currentQualification.issueDate}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Expiry Date</Label><div>{currentQualification.expiryDate}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Verified</Label><div>{currentQualification.verified ? 'Yes' : 'No'}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentQualification.status)}>{currentQualification.status}</Badge></div></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QualificationManagement;
