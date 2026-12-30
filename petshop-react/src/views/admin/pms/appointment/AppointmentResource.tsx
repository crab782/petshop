import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Search,
  Calendar,
  Clock,
  Check,
  X,
  User,
  Building2,
  Wrench,
  Monitor,
  AlertCircle,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Label,
} from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface ResourceSchedule {
  id: number;
  merchantId: number;
  merchantName: string;
  resourceType: 'staff' | 'vet' | 'room' | 'equipment';
  resourceName: string;
  resourceId: number;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'unavailable';
}

interface UsageStatistics {
  totalSchedules: number;
  availableSchedules: number;
  bookedSchedules: number;
  unavailableSchedules: number;
  usageRate: number;
}

const resourceTypeOptions = [
  { label: 'Staff', value: 'staff' },
  { label: 'Veterinarian', value: 'vet' },
  { label: 'Room', value: 'room' },
  { label: 'Equipment', value: 'equipment' },
];

const statusOptions = [
  { label: 'Available', value: 'available', color: 'bg-green-500' },
  { label: 'Booked', value: 'booked', color: 'bg-blue-500' },
  { label: 'Unavailable', value: 'unavailable', color: 'bg-red-500' },
];

const AppointmentResource: React.FC = () => {
  const [resourceList, setResourceList] = useState<ResourceSchedule[]>([]);
  const [usageStatistics, setUsageStatistics] = useState<UsageStatistics>({
    totalSchedules: 0,
    availableSchedules: 0,
    bookedSchedules: 0,
    unavailableSchedules: 0,
    usageRate: 0,
  });

  const [queryParams, setQueryParams] = useState({
    resourceType: '',
    status: '',
    startDate: '',
    endDate: '',
  });

  const [loading, setLoading] = useState(false);
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'month'>('week');

  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | undefined>();
  const [form, setForm] = useState({
    merchantId: 1,
    resourceType: 'staff' as 'staff' | 'vet' | 'room' | 'equipment',
    resourceName: '',
    resourceId: 1,
    scheduleDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '18:00',
    status: 'available' as 'available' | 'booked' | 'unavailable',
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 20);

  const getStatusType = (status: string): 'default' | 'secondary' | 'destructive' => {
    const typeMap: Record<string, 'default' | 'secondary' | 'destructive'> = {
      available: 'default',
      booked: 'secondary',
      unavailable: 'destructive',
    };
    return typeMap[status] || 'default';
  };

  const getResourceTypeLabel = (type: string): string => {
    const option = resourceTypeOptions.find((opt) => opt.value === type);
    return option?.label || type;
  };

  const loadResourceList = async () => {
    setLoading(true);
    try {
      const mockData: ResourceSchedule[] = [
        {
          id: 1,
          merchantId: 1,
          merchantName: 'Happy Pet Shop',
          resourceType: 'staff',
          resourceName: 'John - Groomer',
          resourceId: 101,
          scheduleDate: new Date().toISOString().split('T')[0],
          startTime: '09:00',
          endTime: '18:00',
          status: 'available',
        },
        {
          id: 2,
          merchantId: 1,
          merchantName: 'Happy Pet Shop',
          resourceType: 'vet',
          resourceName: 'Dr. Smith',
          resourceId: 102,
          scheduleDate: new Date().toISOString().split('T')[0],
          startTime: '10:00',
          endTime: '17:00',
          status: 'booked',
        },
        {
          id: 3,
          merchantId: 2,
          merchantName: 'Pet Care Center',
          resourceType: 'room',
          resourceName: 'Room A',
          resourceId: 201,
          scheduleDate: new Date().toISOString().split('T')[0],
          startTime: '08:00',
          endTime: '20:00',
          status: 'available',
        },
        {
          id: 4,
          merchantId: 2,
          merchantName: 'Pet Care Center',
          resourceType: 'equipment',
          resourceName: 'X-Ray Machine',
          resourceId: 301,
          scheduleDate: new Date().toISOString().split('T')[0],
          startTime: '09:00',
          endTime: '17:00',
          status: 'unavailable',
        },
      ];
      setResourceList(mockData);
      setTotal(mockData.length);
    } catch (error) {
      console.error('Failed to load resource list:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadResourceListRef = useRef(loadResourceList)
  loadResourceListRef.current = loadResourceList

  const loadUsageStatistics = async () => {
    try {
      const mockStats: UsageStatistics = {
        totalSchedules: 156,
        availableSchedules: 89,
        bookedSchedules: 52,
        unavailableSchedules: 15,
        usageRate: 67.3,
      };
      setUsageStatistics(mockStats);
    } catch (error) {
      console.error('Failed to load usage statistics:', error);
    }
  };
  const loadUsageStatisticsRef = useRef(loadUsageStatistics)
  loadUsageStatisticsRef.current = loadUsageStatistics

  const openCreateDialog = () => {
    setEditingId(undefined);
    setForm({
      merchantId: 1,
      resourceType: 'staff',
      resourceName: '',
      resourceId: 1,
      scheduleDate: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '18:00',
      status: 'available',
    });
    setDialogVisible(true);
  };

  const openEditDialog = (schedule: ResourceSchedule) => {
    setEditingId(schedule.id);
    setForm({
      merchantId: schedule.merchantId,
      resourceType: schedule.resourceType,
      resourceName: schedule.resourceName,
      resourceId: schedule.resourceId,
      scheduleDate: schedule.scheduleDate,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      status: schedule.status,
    });
    setDialogVisible(true);
  };

  const submitForm = async () => {
    try {
      console.log('Submitting form:', editingId ? 'Edit' : 'Create', form);
      setDialogVisible(false);
      loadResourceListRef.current();
      loadUsageStatisticsRef.current();
    } catch (error) {
      console.error('Failed to submit form:', error);
    }
  };

  const deleteSchedule = async (id: number) => {
    if (!confirm('Are you sure you want to delete this schedule?')) return;
    try {
      console.log('Deleting schedule:', id);
      loadResourceListRef.current();
      loadUsageStatisticsRef.current();
    } catch (error) {
      console.error('Failed to delete schedule:', error);
    }
  };

  const handleSearch = () => {
    setPage(1);
    loadResourceListRef.current();
    loadUsageStatisticsRef.current();
  };

  const resetFilter = () => {
    setQueryParams({ resourceType: '', status: '', startDate: '', endDate: '' });
    setPage(1);
    loadResourceListRef.current();
    loadUsageStatisticsRef.current();
  };

  useEffect(() => {
    loadResourceListRef.current();
    loadUsageStatisticsRef.current();
  }, []);

  return (
    <div className="appointment-resource min-h-screen bg-gray-50 p-6">
      <div className="page-header flex justify-between items-center mb-5">
        <div className="header-left">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-1">
            <Calendar className="text-blue-500" />
            Resource Scheduling
          </h2>
          <p className="text-gray-600">PMS System - Resource Schedule Management and Usage Analysis</p>
        </div>
        <div className="header-right flex items-center gap-2">
          <Button variant="outline" onClick={() => { loadResourceListRef.current(); loadUsageStatisticsRef.current(); }} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Create Schedule
          </Button>
        </div>
      </div>

      <div className="stats-row grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-5">
            <div className="stat-title text-sm text-gray-500 mb-2">Total Schedules</div>
            <div className="stat-value text-3xl font-bold text-gray-900 mb-2">{usageStatistics.totalSchedules}</div>
            <div className="stat-detail text-xs text-gray-500">All resources</div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-5">
            <div className="stat-title text-sm text-gray-500 mb-2">Available Resources</div>
            <div className="stat-value text-3xl font-bold text-green-600 mb-2">{usageStatistics.availableSchedules}</div>
            <div className="stat-detail text-xs text-gray-500">
              Ratio: {usageStatistics.totalSchedules > 0 ? ((usageStatistics.availableSchedules / usageStatistics.totalSchedules) * 100).toFixed(1) : 0}%
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-5">
            <div className="stat-title text-sm text-gray-500 mb-2">Booked</div>
            <div className="stat-value text-3xl font-bold text-blue-600 mb-2">{usageStatistics.bookedSchedules}</div>
            <div className="stat-detail text-xs text-gray-500">
              Ratio: {usageStatistics.totalSchedules > 0 ? ((usageStatistics.bookedSchedules / usageStatistics.totalSchedules) * 100).toFixed(1) : 0}%
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg hover:-translate-y-1 transition-all">
          <CardContent className="p-5">
            <div className="stat-title text-sm text-gray-500 mb-2">Usage Rate</div>
            <div className="stat-value text-3xl font-bold text-purple-600 mb-2">{usageStatistics.usageRate.toFixed(1)}%</div>
            <div className="stat-detail text-xs text-gray-500">Average resource utilization</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-5">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Resource Type</label>
              <Select
                value={queryParams.resourceType}
                onValueChange={(v) => setQueryParams(prev => ({ ...prev, resourceType: v }))}
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  {resourceTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Status</label>
              <Select
                value={queryParams.status}
                onValueChange={(v) => setQueryParams(prev => ({ ...prev, status: v }))}
              >
                <SelectTrigger className="w-32">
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

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Start Date</label>
              <Input
                type="date"
                value={queryParams.startDate}
                onChange={(e) => setQueryParams(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-40"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">End Date</label>
              <Input
                type="date"
                value={queryParams.endDate}
                onChange={(e) => setQueryParams(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-40"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
              <Button variant="outline" onClick={resetFilter}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Reset
              </Button>
              <Button variant="secondary">
                <AlertCircle className="mr-2 h-4 w-4" />
                Check Availability
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="charts-row grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Monitor className="text-blue-500" />
              Resource Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Monitor className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Pie chart would be rendered here</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Wrench className="text-green-500" />
              Resource Type Usage Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Wrench className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Bar chart would be rendered here</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2 text-lg">Resource List</CardTitle>
            <div className="view-switcher flex gap-1">
              <Button
                variant={calendarView === 'day' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCalendarView('day')}
              >
                Day View
              </Button>
              <Button
                variant={calendarView === 'week' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCalendarView('week')}
              >
                Week View
              </Button>
              <Button
                variant={calendarView === 'month' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCalendarView('month')}
              >
                Month View
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Schedule ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Merchant</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Resource Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Resource Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Schedule Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Start Time</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">End Time</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : resourceList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  resourceList.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900 border-b">{row.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b">{row.merchantName}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b">
                        <Badge variant="outline">{getResourceTypeLabel(row.resourceType)}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b">{row.resourceName}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b">
                        {new Date(row.scheduleDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {row.startTime}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {row.endTime}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b">
                        <Badge variant={getStatusType(row.status)}>
                          {statusOptions.find((s) => s.value === row.status)?.label || row.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 border-b">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openEditDialog(row)}>
                            <Pencil className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => deleteSchedule(row.id)}>
                            <Trash2 className="w-4 h-4 mr-1 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end items-center mt-4 gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <span className="text-sm text-gray-600">
              Page {page} of {Math.ceil(total / pageSize)}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= Math.ceil(total / pageSize)}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Schedule' : 'Create Schedule'}</DialogTitle>
            <DialogDescription>Fill in the schedule information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Merchant ID</Label>
              <Input
                type="number"
                value={form.merchantId}
                onChange={(e) => setForm(prev => ({ ...prev, merchantId: Number(e.target.value) }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>Resource Type</Label>
              <Select
                value={form.resourceType}
                onValueChange={(v) => setForm(prev => ({ ...prev, resourceType: v as 'staff' | 'vet' | 'room' | 'equipment' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {resourceTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Resource ID</Label>
              <Input
                type="number"
                value={form.resourceId}
                onChange={(e) => setForm(prev => ({ ...prev, resourceId: Number(e.target.value) }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>Resource Name</Label>
              <Input
                value={form.resourceName}
                onChange={(e) => setForm(prev => ({ ...prev, resourceName: e.target.value }))}
                placeholder="Optional"
              />
            </div>

            <div className="grid gap-2">
              <Label>Schedule Date</Label>
              <Input
                type="date"
                value={form.scheduleDate}
                onChange={(e) => setForm(prev => ({ ...prev, scheduleDate: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>Time Range</Label>
              <div className="flex gap-2 items-center">
                <Input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm(prev => ({ ...prev, startTime: e.target.value }))}
                  className="flex-1"
                />
                <span className="text-gray-500">to</span>
                <Input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm(prev => ({ ...prev, endTime: e.target.value }))}
                  className="flex-1"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => setForm(prev => ({ ...prev, status: v as 'available' | 'booked' | 'unavailable' }))}
              >
                <SelectTrigger>
                  <SelectValue />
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>Cancel</Button>
            <Button onClick={submitForm}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentResource;
