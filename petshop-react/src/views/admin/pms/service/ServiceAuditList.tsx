import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  Badge,
  Input,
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

interface ServiceAudit {
  id: number;
  serviceName: string;
  merchantName: string;
  category: string;
  auditType: 'new' | 'update' | 'renewal';
  status: 'pending' | 'approved' | 'rejected';
  submitTime: string;
  auditor?: string;
  auditTime?: string;
  remark?: string;
}

const ServiceAuditList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [auditList, setAuditList] = useState<ServiceAudit[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentAudit, setCurrentAudit] = useState<ServiceAudit | null>(null);

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const [statistics, setStatistics] = useState({
    totalAudits: 0,
    pendingAudits: 0,
    approvedAudits: 0,
    rejectedAudits: 0,
  });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive',
    };
    return variants[status] || 'default';
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
    };
    return labels[status] || status;
  };

  const getAuditTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      new: 'New Service',
      update: 'Update',
      renewal: 'Renewal',
    };
    return labels[type] || type;
  };

  const handleViewDetail = (audit: ServiceAudit) => {
    setCurrentAudit(audit);
    setDialogVisible(true);
  };

  const handleApprove = (audit: ServiceAudit) => {
    if (!confirm(`Approve service "${audit.serviceName}"?`)) return;
    console.log('Approving:', audit.id);
    loadAuditListRef.current();
  };

  const handleReject = (audit: ServiceAudit) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    console.log('Rejecting:', audit.id, reason);
    loadAuditListRef.current();
  };

  const loadAuditList = async () => {
    setLoading(true);
    try {
      const mockData: ServiceAudit[] = [
        {
          id: 1,
          serviceName: 'Premium Pet Grooming',
          merchantName: 'Happy Pet Shop',
          category: 'grooming',
          auditType: 'new',
          status: 'pending',
          submitTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toLocaleString(),
        },
        {
          id: 2,
          serviceName: 'Veterinary Consultation',
          merchantName: 'Pet Care Center',
          category: 'veterinary',
          auditType: 'update',
          status: 'approved',
          submitTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString(),
          auditor: 'Admin User',
          auditTime: new Date().toLocaleString(),
        },
        {
          id: 3,
          serviceName: 'Pet Boarding Service',
          merchantName: 'Pet Paradise',
          category: 'boarding',
          auditType: 'new',
          status: 'rejected',
          submitTime: new Date(Date.now() - 48 * 60 * 60 * 1000).toLocaleString(),
          auditor: 'Admin User',
          auditTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString(),
          remark: 'Missing required documentation',
        },
      ];
      setAuditList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalAudits: 156, pendingAudits: 23, approvedAudits: 118, rejectedAudits: 15 });
    } catch (error) {
      console.error('Error loading audit list:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadAuditListRef = useRef(loadAuditList)
  loadAuditListRef.current = loadAuditList

  useEffect(() => {
    loadAuditListRef.current();
  }, []);

  return (
    <div className="service-audit-list p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <FileText size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Audits</div>
              <div className="text-2xl font-bold">{statistics.totalAudits}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
              <Clock size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Pending</div>
              <div className="text-2xl font-bold text-amber-500">{statistics.pendingAudits}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <CheckCircle size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Approved</div>
              <div className="text-2xl font-bold text-green-500">{statistics.approvedAudits}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0">
              <XCircle size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Rejected</div>
              <div className="text-2xl font-bold text-red-500">{statistics.rejectedAudits}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Label>Keyword Search</Label>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter service or merchant name"
                className="w-48"
              />
            </div>

            <div className="flex items-center gap-2">
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={loadAuditList}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadAuditListRef.current(); }}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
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
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Audit Type</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Submit Time</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Loading...</td>
                  </tr>
                ) : auditList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">No data available</td>
                  </tr>
                ) : (
                  auditList.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3 font-medium">{item.serviceName}</td>
                      <td className="px-4 py-3">{item.merchantName}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{item.category}</Badge>
                      </td>
                      <td className="px-4 py-3">{getAuditTypeLabel(item.auditType)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(item.status)}>{getStatusLabel(item.status)}</Badge>
                      </td>
                      <td className="px-4 py-3">{item.submitTime}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {item.status === 'pending' && (
                            <>
                              <Button size="sm" variant="ghost" onClick={() => handleApprove(item)}>
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => handleReject(item)}>
                                <XCircle className="h-4 w-4 text-red-500" />
                              </Button>
                            </>
                          )}
                        </div>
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
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm">{page}</span>
              <Button size="sm" variant="outline" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Audit Details</DialogTitle>
          </DialogHeader>
          {currentAudit && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Service Name</Label>
                <div>{currentAudit.serviceName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Merchant</Label>
                <div>{currentAudit.merchantName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Category</Label>
                <div><Badge variant="outline">{currentAudit.category}</Badge></div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Audit Type</Label>
                <div>{getAuditTypeLabel(currentAudit.auditType)}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Status</Label>
                <div><Badge variant={getStatusVariant(currentAudit.status)}>{getStatusLabel(currentAudit.status)}</Badge></div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Submit Time</Label>
                <div>{currentAudit.submitTime}</div>
              </div>
              {currentAudit.auditor && (
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Auditor</Label>
                  <div>{currentAudit.auditor}</div>
                </div>
              )}
              {currentAudit.auditTime && (
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Audit Time</Label>
                  <div>{currentAudit.auditTime}</div>
                </div>
              )}
              {currentAudit.remark && (
                <div className="space-y-1 col-span-2">
                  <Label className="text-muted-foreground">Remark</Label>
                  <div>{currentAudit.remark}</div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceAuditList;
