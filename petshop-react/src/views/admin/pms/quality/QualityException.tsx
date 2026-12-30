import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  Edit2,
  Bell,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
  DialogDescription,
  DialogFooter,
} from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface QualityException {
  id: number;
  exceptionType: string;
  merchantName: string;
  description: string;
  level: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'processing' | 'resolved';
  handler: string;
  createdAt: string;
  impactScope: string;
  evidence?: string[];
  processRecords?: Array<{ action: string; handler: string; description: string; createdAt: string }>;
}

interface Statistics {
  totalExceptions: number;
  pendingExceptions: number;
  processingExceptions: number;
  resolvedExceptions: number;
}

const exceptionTypeOptions = [
  { label: 'Service Quality', value: 'service_quality' },
  { label: 'Customer Complaint', value: 'complaint' },
  { label: 'Safety Issue', value: 'safety' },
  { label: 'Hygiene Issue', value: 'hygiene' },
  { label: 'Price Dispute', value: 'price' },
  { label: 'Other', value: 'other' },
];

const QualityExceptionPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [exceptionList, setExceptionList] = useState<QualityException[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalExceptions: 0,
    pendingExceptions: 0,
    processingExceptions: 0,
    resolvedExceptions: 0,
  });

  const [filterForm, setFilterForm] = useState({
    exceptionType: '',
    status: '',
    startDate: '',
    endDate: '',
  });

  const [detailDialogVisible, setDetailDialogVisible] = useState(false);
  const [processDialogVisible, setProcessDialogVisible] = useState(false);
  const [currentException, setCurrentException] = useState<QualityException | null>(null);
  const [processForm, setProcessForm] = useState({ status: 'processing', description: '', result: '' });
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const getExceptionTypeLabel = (type: string): string => {
    const option = exceptionTypeOptions.find((opt) => opt.value === type);
    return option?.label || type;
  };

  const getExceptionTypeVariant = (type: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      service_quality: 'secondary',
      complaint: 'destructive',
      safety: 'destructive',
      hygiene: 'secondary',
      price: 'default',
      other: 'default',
    };
    return variants[type] || 'default';
  };

  const getLevelLabel = (level: string): string => {
    const labels: Record<string, string> = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
    return labels[level] || level;
  };

  const getLevelVariant = (level: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      low: 'secondary',
      medium: 'default',
      high: 'destructive',
      critical: 'destructive',
    };
    return variants[level] || 'default';
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = { pending: 'Pending', processing: 'Processing', resolved: 'Resolved' };
    return labels[status] || status;
  };

  const getStatusVariant = (status: string): 'default' | 'secondary' => {
    const variants: Record<string, 'default' | 'secondary'> = {
      pending: 'secondary',
      processing: 'default',
      resolved: 'default',
    };
    return variants[status] || 'default';
  };

  const loadStatistics = async () => {
    try {
      setStatistics({
        totalExceptions: 156,
        pendingExceptions: 42,
        processingExceptions: 28,
        resolvedExceptions: 86,
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };
  const loadStatisticsRef = useRef(loadStatistics)
  loadStatisticsRef.current = loadStatistics

  const loadExceptionList = async () => {
    setLoading(true);
    try {
      const mockData: QualityException[] = [
        {
          id: 1,
          exceptionType: 'service_quality',
          merchantName: 'Happy Pet Shop',
          description: 'Customer reported poor grooming service quality',
          level: 'high',
          status: 'pending',
          handler: '',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          impactScope: 'Single customer',
        },
        {
          id: 2,
          exceptionType: 'complaint',
          merchantName: 'Pet Care Center',
          description: 'Multiple complaints about staff attitude',
          level: 'critical',
          status: 'processing',
          handler: 'Admin User',
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          impactScope: 'Multiple customers',
          processRecords: [
            { action: 'Investigation Started', handler: 'Admin User', description: 'Initial contact with merchant', createdAt: new Date().toISOString() },
          ],
        },
        {
          id: 3,
          exceptionType: 'hygiene',
          merchantName: 'Pet Paradise',
          description: 'Store cleanliness below standard',
          level: 'medium',
          status: 'resolved',
          handler: 'Support Team',
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          impactScope: 'Store environment',
        },
      ];
      setExceptionList(mockData);
      setTotal(mockData.length);
    } catch (error) {
      console.error('Error loading exception list:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadExceptionListRef = useRef(loadExceptionList)
  loadExceptionListRef.current = loadExceptionList

  const handleViewDetail = (exception: QualityException) => {
    setCurrentException(exception);
    setDetailDialogVisible(true);
  };

  const handleProcess = (exception: QualityException) => {
    setCurrentException(exception);
    setProcessForm({ status: 'processing', description: '', result: '' });
    setProcessDialogVisible(true);
  };

  const handleSubmitProcess = async () => {
    if (!processForm.description) {
      alert('Please enter processing description');
      return;
    }
    try {
      console.log('Submitting process:', currentException?.id, processForm);
      setProcessDialogVisible(false);
      loadExceptionListRef.current();
      loadStatisticsRef.current();
    } catch (error) {
      console.error('Error submitting process:', error);
    }
  };

  const handleNotify = (exception: QualityException) => {
    if (!confirm(`Send warning notification to "${exception.merchantName}"?`)) return;
    console.log('Sending notification:', exception.id);
  };

  const handleBatchNotify = () => {
    if (selectedIds.length === 0) {
      alert('Please select exceptions to notify');
      return;
    }
    if (!confirm(`Send warning notifications for ${selectedIds.length} selected exceptions?`)) return;
    console.log('Batch notify:', selectedIds);
  };

  const handleSearch = () => {
    setPage(1);
    loadExceptionListRef.current();
    loadStatisticsRef.current();
  };

  const handleReset = () => {
    setFilterForm({ exceptionType: '', status: '', startDate: '', endDate: '' });
    setPage(1);
    loadExceptionListRef.current();
    loadStatisticsRef.current();
  };

  useEffect(() => {
    loadStatisticsRef.current();
    loadExceptionListRef.current();
  }, []);

  return (
    <div className="quality-exception p-5">
      <div className="grid grid-cols-4 gap-5 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
              <FileText size={28} />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{statistics.totalExceptions}</div>
              <div className="text-sm text-muted-foreground">Total Exceptions</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white">
              <Bell size={28} />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{statistics.pendingExceptions}</div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-500 flex items-center justify-center text-white">
              <Clock size={28} />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{statistics.processingExceptions}</div>
              <div className="text-sm text-muted-foreground">Processing</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white">
              <CheckCircle size={28} />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{statistics.resolvedExceptions}</div>
              <div className="text-sm text-muted-foreground">Resolved</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Label>Exception Type</Label>
              <Select
                value={filterForm.exceptionType}
                onValueChange={(v) => setFilterForm(prev => ({ ...prev, exceptionType: v }))}
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  {exceptionTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Label>Status</Label>
              <Select
                value={filterForm.status}
                onValueChange={(v) => setFilterForm(prev => ({ ...prev, status: v }))}
              >
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={filterForm.startDate}
                onChange={(e) => setFilterForm(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-36"
              />
            </div>

            <div className="flex items-center gap-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={filterForm.endDate}
                onChange={(e) => setFilterForm(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-36"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-1" />
                Search
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-1" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Quality Exception List</CardTitle>
          <Button variant="secondary" onClick={handleBatchNotify}>
            <Bell className="h-4 w-4 mr-1" />
            Batch Notify
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium w-12">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(exceptionList.map((item) => item.id));
                        } else {
                          setSelectedIds([]);
                        }
                      }}
                      checked={selectedIds.length === exceptionList.length && exceptionList.length > 0}
                      className="rounded"
                    />
                  </th>
                  <th className="px-4 py-3 text-left font-medium">ID</th>
                  <th className="px-4 py-3 text-left font-medium">Exception Type</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant</th>
                  <th className="px-4 py-3 text-left font-medium">Description</th>
                  <th className="px-4 py-3 text-left font-medium">Severity</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Handler</th>
                  <th className="px-4 py-3 text-left font-medium">Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      Loading...
                    </td>
                  </tr>
                ) : exceptionList.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      No data available
                    </td>
                  </tr>
                ) : (
                  exceptionList.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedIds(prev => ([...prev, item.id]));
                            } else {
                              setSelectedIds(selectedIds.filter((id) => id !== item.id));
                            }
                          }}
                          className="rounded"
                        />
                      </td>
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getExceptionTypeVariant(item.exceptionType)}>
                          {getExceptionTypeLabel(item.exceptionType)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">{item.merchantName}</td>
                      <td className="px-4 py-3 max-w-xs truncate">{item.description}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getLevelVariant(item.level)}>{getLevelLabel(item.level)}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(item.status)}>{getStatusLabel(item.status)}</Badge>
                      </td>
                      <td className="px-4 py-3">{item.handler || '-'}</td>
                      <td className="px-4 py-3">{new Date(item.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {(item.status === 'pending' || item.status === 'processing') && (
                            <Button size="sm" variant="ghost" onClick={() => handleProcess(item)}>
                              <Edit2 className="h-4 w-4" />
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => handleNotify(item)}>
                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                          </Button>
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
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <span className="text-sm">{page}</span>
              <Button size="sm" variant="outline" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Exception Details</DialogTitle>
          </DialogHeader>
          {currentException && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Exception ID</Label>
                <div>{currentException.id}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Exception Type</Label>
                <div>
                  <Badge variant={getExceptionTypeVariant(currentException.exceptionType)}>
                    {getExceptionTypeLabel(currentException.exceptionType)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Merchant</Label>
                <div>{currentException.merchantName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Severity</Label>
                <div>
                  <Badge variant={getLevelVariant(currentException.level)}>
                    {getLevelLabel(currentException.level)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Status</Label>
                <div>
                  <Badge variant={getStatusVariant(currentException.status)}>
                    {getStatusLabel(currentException.status)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Handler</Label>
                <div>{currentException.handler || 'Unassigned'}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Impact Scope</Label>
                <div>{currentException.impactScope}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Created At</Label>
                <div>{new Date(currentException.createdAt).toLocaleString()}</div>
              </div>
              <div className="space-y-1 col-span-2">
                <Label className="text-muted-foreground">Description</Label>
                <div>{currentException.description}</div>
              </div>
              {currentException.processRecords && currentException.processRecords.length > 0 && (
                <div className="space-y-2 col-span-2">
                  <Label className="text-muted-foreground">Process Records</Label>
                  <div className="space-y-2">
                    {currentException.processRecords.map((record, index) => (
                      <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                        <div className="font-medium">{record.action}</div>
                        <div className="text-sm text-muted-foreground">Handler: {record.handler}</div>
                        <div className="text-sm text-muted-foreground">{record.description}</div>
                        <div className="text-xs text-muted-foreground">{new Date(record.createdAt).toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogVisible(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={processDialogVisible} onOpenChange={setProcessDialogVisible}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Process Exception</DialogTitle>
            <DialogDescription>Fill in the processing information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={processForm.status}
                onValueChange={(v) => setProcessForm(prev => ({ ...prev, status: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Processing Description *</Label>
              <textarea
                value={processForm.description}
                onChange={(e) => setProcessForm(prev => ({ ...prev, description: e.target.value }))}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Enter processing description"
              />
            </div>
            <div className="space-y-2">
              <Label>Processing Result</Label>
              <textarea
                value={processForm.result}
                onChange={(e) => setProcessForm(prev => ({ ...prev, result: e.target.value }))}
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Enter processing result"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProcessDialogVisible(false)}>Cancel</Button>
            <Button onClick={handleSubmitProcess}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QualityExceptionPage;
