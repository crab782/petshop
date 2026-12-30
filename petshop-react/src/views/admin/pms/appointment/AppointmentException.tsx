import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import {
  TriangleAlert,
  Search,
  RefreshCw,
  Trash2,
  Edit2,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Label,
} from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface AppointmentException {
  id: number;
  exceptionType: string;
  orderNo: string;
  serviceName: string;
  merchantName: string;
  userName: string;
  description: string;
  status: string;
  handlerName: string;
  createdAt: string;
  updatedAt: string;
  handleResult?: string;
}

interface StatisticsData {
  totalCount: number;
  pendingCount: number;
  handlingCount: number;
  resolvedCount: number;
  ignoredCount: number;
  avgHandleTime: number;
}

const statusOptions = [
  { label: 'Pending', value: 'pending' },
  { label: 'Handling', value: 'handling' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Ignored', value: 'ignored' },
];

const exceptionTypeOptions = [
  { label: 'Timeout Unconfirmed', value: 'timeout_unconfirmed' },
  { label: 'Resource Conflict', value: 'resource_conflict' },
  { label: 'Customer Complaint', value: 'complaint' },
  { label: 'Merchant Cancel', value: 'merchant_cancel' },
  { label: 'System Error', value: 'system_error' },
  { label: 'Other', value: 'other' },
];

const AppointmentException: React.FC = () => {
  const [exceptionList, setExceptionList] = useState<AppointmentException[]>([]);
  const [statisticsData, setStatisticsData] = useState<StatisticsData>({
    totalCount: 0,
    pendingCount: 0,
    handlingCount: 0,
    resolvedCount: 0,
    ignoredCount: 0,
    avgHandleTime: 0,
  });

  const [queryParams, setQueryParams] = useState({
    exceptionType: '',
    status: '',
    startDate: '',
    endDate: '',
  });

  const [loading, setLoading] = useState(false);
  const [detailDialogVisible, setDetailDialogVisible] = useState(false);
  const [handleDialogVisible, setHandleDialogVisible] = useState(false);
  const [historyDialogVisible, setHistoryDialogVisible] = useState(false);
  const [currentException, setCurrentException] = useState<AppointmentException | null>(null);
  const [handleForm, setHandleForm] = useState({
    status: 'handling' as 'handling' | 'resolved' | 'ignored',
    handleResult: '',
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 20);

  const getUrgencyLevel = (exception: AppointmentException): 'default' | 'secondary' | 'destructive' => {
    const now = new Date();
    const createdAt = new Date(exception.createdAt);
    const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

    if (hoursDiff > 24) return 'destructive';
    if (hoursDiff > 12) return 'secondary';
    return 'default';
  };

  const getStatusType = (status: string): 'default' | 'secondary' | 'success' | 'destructive' => {
    const typeMap: Record<string, 'default' | 'secondary' | 'success' | 'destructive'> = {
      pending: 'secondary',
      handling: 'default',
      resolved: 'success',
      ignored: 'secondary',
    };
    return typeMap[status] || 'secondary';
  };

  const getExceptionTypeLabel = (type: string): string => {
    const option = exceptionTypeOptions.find((opt) => opt.value === type);
    return option?.label || type;
  };

  const loadExceptionList = async () => {
    setLoading(true);
    try {
      const mockData: AppointmentException[] = [
        {
          id: 1,
          exceptionType: 'timeout_unconfirmed',
          orderNo: 'APT-2024-001',
          serviceName: 'Pet Grooming',
          merchantName: 'Happy Pet Shop',
          userName: 'John Doe',
          description: 'Appointment not confirmed within 30 minutes',
          status: 'pending',
          handlerName: '',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 2,
          exceptionType: 'resource_conflict',
          orderNo: 'APT-2024-002',
          serviceName: 'Veterinary Checkup',
          merchantName: 'Pet Care Center',
          userName: 'Jane Smith',
          description: 'Double booking for the same time slot',
          status: 'handling',
          handlerName: 'Admin User',
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 3,
          exceptionType: 'complaint',
          orderNo: 'APT-2024-003',
          serviceName: 'Pet Boarding',
          merchantName: 'Pet Paradise',
          userName: 'Mike Johnson',
          description: 'Customer complaint about service quality',
          status: 'resolved',
          handlerName: 'Support Team',
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          handleResult: 'Refund issued and apology sent',
        },
      ];
      setExceptionList(mockData);
      setTotal(mockData.length);
    } catch (error) {
      console.error('Failed to load exception list:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadExceptionListRef = useRef(loadExceptionList)
  loadExceptionListRef.current = loadExceptionList

  const loadStatistics = async () => {
    try {
      const mockStats: StatisticsData = {
        totalCount: 45,
        pendingCount: 12,
        handlingCount: 8,
        resolvedCount: 23,
        ignoredCount: 2,
        avgHandleTime: 45,
      };
      setStatisticsData(mockStats);
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  };
  const loadStatisticsRef = useRef(loadStatistics)
  loadStatisticsRef.current = loadStatistics

  const viewDetail = (exception: AppointmentException) => {
    setCurrentException(exception);
    setDetailDialogVisible(true);
  };

  const openHandleDialog = (exception: AppointmentException) => {
    setCurrentException(exception);
    setHandleForm({ status: 'handling', handleResult: '' });
    setHandleDialogVisible(true);
  };

  const submitHandle = async () => {
    if (!currentException) return;
    try {
      console.log('Submitting handle:', currentException.id, handleForm);
      setHandleDialogVisible(false);
      loadExceptionListRef.current();
      loadStatisticsRef.current();
    } catch (error) {
      console.error('Failed to handle exception:', error);
    }
  };

  const deleteException = async (id: number) => {
    if (!confirm('Are you sure you want to delete this exception record?')) return;
    try {
      console.log('Deleting exception:', id);
      loadExceptionListRef.current();
      loadStatisticsRef.current();
    } catch (error) {
      console.error('Failed to delete exception:', error);
    }
  };

  const handleSearch = () => {
    setPage(1);
    loadExceptionListRef.current();
    loadStatisticsRef.current();
  };

  const resetFilter = () => {
    setQueryParams({ exceptionType: '', status: '', startDate: '', endDate: '' });
    setPage(1);
    loadExceptionListRef.current();
    loadStatisticsRef.current();
  };

  useEffect(() => {
    loadExceptionListRef.current();
    loadStatisticsRef.current();
  }, []);

  return (
    <div className="appointment-exception p-5">
      <div className="page-header flex justify-between items-center mb-5">
        <div className="header-left">
          <h2 className="text-2xl text-gray-900 flex items-center gap-2 mb-1">
            <TriangleAlert className="w-6 h-6" />
            Exception Handling
          </h2>
          <p className="text-gray-500 text-sm">PMS System - Appointment Exception Monitoring and Handling</p>
        </div>
        <div className="header-right">
          <Button variant="default" onClick={() => { loadExceptionListRef.current(); loadStatisticsRef.current(); }} disabled={loading}>
            <RefreshCw className="w-4 h-4 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="stats-row grid grid-cols-4 gap-5 mb-5">
        <Card className="stat-card bg-gradient-to-br from-blue-50 to-cyan-50 hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-500 mb-2">Total Exceptions</div>
            <div className="stat-value text-3xl font-bold text-gray-900 mb-2">{statisticsData.totalCount}</div>
            <div className="stat-detail text-xs text-gray-500">
              Avg Handle Time: {(statisticsData.avgHandleTime / 60).toFixed(1)} min
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card bg-gradient-to-br from-amber-50 to-yellow-50 hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-500 mb-2">Pending</div>
            <div className="stat-value text-3xl font-bold text-amber-600 mb-2">{statisticsData.pendingCount}</div>
            <div className="stat-detail text-xs text-gray-500">Need immediate attention</div>
          </CardContent>
        </Card>

        <Card className="stat-card bg-gradient-to-br from-blue-50 to-indigo-50 hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-500 mb-2">Handling</div>
            <div className="stat-value text-3xl font-bold text-blue-600 mb-2">{statisticsData.handlingCount}</div>
            <div className="stat-detail text-xs text-gray-500">Being coordinated</div>
          </CardContent>
        </Card>

        <Card className="stat-card bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-6">
            <div className="stat-title text-sm text-gray-500 mb-2">Resolved</div>
            <div className="stat-value text-3xl font-bold text-green-600 mb-2">{statisticsData.resolvedCount}</div>
            <div className="stat-detail text-xs text-gray-500">
              Resolution Rate: {statisticsData.totalCount > 0 ? ((statisticsData.resolvedCount / statisticsData.totalCount) * 100).toFixed(1) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="filter-card mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Filter Conditions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="filter-form flex flex-wrap gap-4 items-end">
            <div className="filter-item flex flex-col gap-1">
              <Label>Exception Type</Label>
              <Select
                value={queryParams.exceptionType}
                onValueChange={(v) => setQueryParams(prev => ({ ...prev, exceptionType: v }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  {exceptionTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="filter-item flex flex-col gap-1">
              <Label>Status</Label>
              <Select
                value={queryParams.status}
                onValueChange={(v) => setQueryParams(prev => ({ ...prev, status: v }))}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="filter-item flex flex-col gap-1">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={queryParams.startDate}
                onChange={(e) => setQueryParams(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-[150px]"
              />
            </div>

            <div className="filter-item flex flex-col gap-1">
              <Label>End Date</Label>
              <Input
                type="date"
                value={queryParams.endDate}
                onChange={(e) => setQueryParams(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-[150px]"
              />
            </div>

            <div className="filter-actions flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-1" />
                Search
              </Button>
              <Button variant="outline" onClick={resetFilter}>
                <RefreshCw className="w-4 h-4 mr-1" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="table-card">
        <CardContent className="p-0">
          <div className="table-wrapper max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Exception ID</TableHead>
                  <TableHead className="w-[120px]">Exception Type</TableHead>
                  <TableHead className="w-[150px]">Order No</TableHead>
                  <TableHead className="w-[150px]">Service Name</TableHead>
                  <TableHead className="w-[150px]">Merchant</TableHead>
                  <TableHead className="w-[100px]">User</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-[100px]">Status</TableHead>
                  <TableHead className="w-[100px]">Handler</TableHead>
                  <TableHead className="w-[160px]">Created At</TableHead>
                  <TableHead className="w-[250px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : exceptionList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-8 text-gray-500">
                      No data available
                    </TableCell>
                  </TableRow>
                ) : (
                  exceptionList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>
                        <Badge variant={getUrgencyLevel(row)}>{getExceptionTypeLabel(row.exceptionType)}</Badge>
                      </TableCell>
                      <TableCell>{row.orderNo}</TableCell>
                      <TableCell>{row.serviceName}</TableCell>
                      <TableCell>{row.merchantName}</TableCell>
                      <TableCell>{row.userName}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{row.description}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusType(row.status)}>
                          {statusOptions.find((s) => s.value === row.status)?.label || row.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{row.handlerName || '-'}</TableCell>
                      <TableCell>{new Date(row.createdAt).toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => viewDetail(row)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          {(row.status === 'pending' || row.status === 'handling') && (
                            <Button variant="ghost" size="sm" onClick={() => openHandleDialog(row)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => deleteException(row.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="pagination-container flex justify-between items-center p-4 border-t">
            <div className="pagination-info text-sm text-gray-500">Total {total} records</div>
            <div className="pagination-controls flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="page-number text-sm text-gray-600 min-w-[32px] text-center">{page}</span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= Math.ceil(total / pageSize)}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Exception Details</DialogTitle>
            <DialogDescription>View detailed information of the exception record</DialogDescription>
          </DialogHeader>
          {currentException && (
            <div className="detail-content py-4 space-y-3">
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Exception ID</Label>
                <span>{currentException.id}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Exception Type</Label>
                <span>{getExceptionTypeLabel(currentException.exceptionType)}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Order No</Label>
                <span>{currentException.orderNo || '-'}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Service Name</Label>
                <span>{currentException.serviceName || '-'}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Merchant</Label>
                <span>{currentException.merchantName || '-'}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">User</Label>
                <span>{currentException.userName || '-'}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Description</Label>
                <span>{currentException.description || '-'}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Status</Label>
                <Badge variant={getStatusType(currentException.status)}>
                  {statusOptions.find((s) => s.value === currentException.status)?.label || currentException.status}
                </Badge>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Handler</Label>
                <span>{currentException.handlerName || 'Unassigned'}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Handle Result</Label>
                <span>{currentException.handleResult || '-'}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Created At</Label>
                <span>{new Date(currentException.createdAt).toLocaleString()}</span>
              </div>
              <div className="detail-row flex gap-4">
                <Label className="min-w-[100px] text-right text-gray-500">Updated At</Label>
                <span>{new Date(currentException.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogVisible(false)}>Close</Button>
            {currentException && (currentException.status === 'pending' || currentException.status === 'handling') && (
              <Button onClick={() => { setDetailDialogVisible(false); openHandleDialog(currentException); }}>
                Handle
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={handleDialogVisible} onOpenChange={setHandleDialogVisible}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Handle Exception</DialogTitle>
            <DialogDescription>Fill in the handling result and status</DialogDescription>
          </DialogHeader>
          <div className="handle-form py-4 space-y-4">
            <div className="form-item">
              <Label>Handling Status</Label>
              <Select
                value={handleForm.status}
                onValueChange={(v) => setHandleForm(prev => ({ ...prev, status: v as 'handling' | 'resolved' | 'ignored' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="handling">Handling</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="ignored">Ignored</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="form-item">
              <Label>Handling Result</Label>
              <textarea
                value={handleForm.handleResult}
                onChange={(e) => setHandleForm(prev => ({ ...prev, handleResult: e.target.value }))}
                className="w-full min-h-[100px] p-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Please enter the handling result description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHandleDialogVisible(false)}>Cancel</Button>
            <Button onClick={submitHandle}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentException;
