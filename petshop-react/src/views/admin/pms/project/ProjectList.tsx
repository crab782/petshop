import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCcw, Trash2, Eye, Edit2, Plus, FolderOpen, CheckCircle2, X } from 'lucide-react';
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
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Label,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface OperationProject {
  id: number;
  projectName: string;
  projectType: string;
  description?: string;
  startDate: string;
  endDate: string;
  budget?: number;
  targetAudience?: string;
  expectedResult?: string;
  managerId?: number;
  managerName?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const projectTypeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'outline' }> = {
  promotion: { text: 'Promotion', variant: 'default' },
  activity: { text: 'Activity', variant: 'secondary' },
  cooperation: { text: 'Cooperation', variant: 'outline' },
};

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' }> = {
  planning: { text: 'Planning', variant: 'secondary' },
  ongoing: { text: 'Ongoing', variant: 'default' },
  completed: { text: 'Completed', variant: 'default' },
  cancelled: { text: 'Cancelled', variant: 'destructive' },
};

const ProjectList: React.FC = () => {
  const [tableData, setTableData] = useState<OperationProject[]>([]);
  const [loading, setLoading] = useState(false);

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    projectType: '',
    status: '',
    dateRange: ['', ''],
  });

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const mockData: OperationProject[] = [
        {
          id: 1,
          projectName: 'Summer Pet Grooming Festival',
          projectType: 'promotion',
          description: 'Summer promotion for pet grooming services',
          startDate: '2024-06-01',
          endDate: '2024-08-31',
          budget: 50000,
          managerId: 1,
          managerName: 'John Doe',
          status: 'ongoing',
          createdAt: '2024-05-15T10:00:00Z',
          updatedAt: '2024-05-15T10:00:00Z',
        },
        {
          id: 2,
          projectName: 'Pet Health Check Month',
          projectType: 'activity',
          description: 'Monthly health check campaign',
          startDate: '2024-07-01',
          endDate: '2024-07-31',
          budget: 30000,
          managerId: 2,
          managerName: 'Jane Smith',
          status: 'planning',
          createdAt: '2024-05-20T14:00:00Z',
          updatedAt: '2024-05-20T14:00:00Z',
        },
        {
          id: 3,
          projectName: 'Pet Store Partnership Program',
          projectType: 'cooperation',
          description: 'Partnership program with local pet stores',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          budget: 100000,
          managerId: 1,
          managerName: 'John Doe',
          status: 'ongoing',
          createdAt: '2024-01-01T09:00:00Z',
          updatedAt: '2024-05-01T09:00:00Z',
        },
        {
          id: 4,
          projectName: 'New Year Pet Party',
          projectType: 'activity',
          description: 'New Year celebration event',
          startDate: '2024-01-15',
          endDate: '2024-01-15',
          budget: 20000,
          managerId: 3,
          managerName: 'Mike Johnson',
          status: 'completed',
          createdAt: '2023-12-01T10:00:00Z',
          updatedAt: '2024-01-16T10:00:00Z',
        },
      ];
      setTableData(mockData);
      setTotal(mockData.length);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };
  const fetchProjectsRef = useRef(fetchProjects)
  fetchProjectsRef.current = fetchProjects

  const handleSearch = () => {
    setPage(1);
    fetchProjectsRef.current();
  };

  const handleReset = () => {
    setSearchForm({ keyword: '', projectType: '', status: '', dateRange: ['', ''] });
    setPage(1);
    fetchProjectsRef.current();
  };

  const handleView = (row: OperationProject) => {
    console.log('View project:', row.id);
  };

  const handleEdit = (row: OperationProject) => {
    console.log('Edit project:', row.id);
  };

  const handleDelete = (row: OperationProject) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    console.log('Delete project:', row.id);
    fetchProjectsRef.current();
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) {
      alert('Please select projects to delete');
      return;
    }
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} selected projects?`)) return;
    console.log('Batch delete:', selectedIds);
    setSelectedIds([]);
    fetchProjectsRef.current();
  };

  const handleStatusChange = async (row: OperationProject, status: string) => {
    console.log('Change status:', row.id, status);
    fetchProjectsRef.current();
  };

  const handleCreate = () => {
    console.log('Create new project');
  };

  const handleSelectionChange = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => ([...prev, id]));
    } else {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    }
  };

  useEffect(() => {
    fetchProjectsRef.current();
  }, []);

  return (
    <div className="project-list flex flex-col gap-4 p-5">
      <Card className="search-card">
        <CardContent className="pt-6">
          <div className="search-form flex flex-wrap gap-4 items-end">
            <div className="form-item flex flex-col gap-1">
              <Label>Keyword</Label>
              <Input
                value={searchForm.keyword}
                onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
                placeholder="Enter project name"
                className="w-[200px]"
              />
            </div>
            <div className="form-item flex flex-col gap-1">
              <Label>Project Type</Label>
              <Select
                value={searchForm.projectType}
                onValueChange={(v) => setSearchForm(prev => ({ ...prev, projectType: v }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="promotion">Promotion</SelectItem>
                  <SelectItem value="activity">Activity</SelectItem>
                  <SelectItem value="cooperation">Cooperation</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="form-item flex flex-col gap-1">
              <Label>Project Status</Label>
              <Select
                value={searchForm.status}
                onValueChange={(v) => setSearchForm(prev => ({ ...prev, status: v }))}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">Planning</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="form-item flex flex-col gap-1">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={searchForm.dateRange[0]}
                onChange={(e) => setSearchForm(prev => ({ ...prev, dateRange: [e.target.value, searchForm.dateRange[1]] }))}
                className="w-[120px]"
              />
            </div>
            <div className="form-item flex flex-col gap-1">
              <Label>End Date</Label>
              <Input
                type="date"
                value={searchForm.dateRange[1]}
                onChange={(e) => setSearchForm(prev => ({ ...prev, dateRange: [searchForm.dateRange[0], e.target.value] }))}
                className="w-[120px]"
              />
            </div>
            <div className="form-actions flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-1" />
                Search
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCcw className="w-4 h-4 mr-1" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="toolbar-card">
        <CardContent className="pt-6">
          <div className="toolbar flex justify-between items-center">
            <div className="toolbar-left flex gap-3">
              <Button onClick={handleCreate}>
                <Plus className="w-4 h-4 mr-1" />
                New Project
              </Button>
              <Button variant="destructive" disabled={selectedIds.length === 0} onClick={handleBatchDelete}>
                <Trash2 className="w-4 h-4 mr-1" />
                Batch Delete
              </Button>
            </div>
            <div className="toolbar-right">
              {selectedIds.length > 0 && (
                <span className="selected-count text-sm text-gray-600">
                  {selectedIds.length} items selected
                </span>
              )}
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
                  <TableHead className="w-[50px]"></TableHead>
                  <TableHead className="w-[80px]">Project ID</TableHead>
                  <TableHead>Project Name</TableHead>
                  <TableHead className="w-[120px]">Project Type</TableHead>
                  <TableHead className="w-[100px]">Status</TableHead>
                  <TableHead className="w-[100px]">Budget</TableHead>
                  <TableHead className="w-[120px]">Start Date</TableHead>
                  <TableHead className="w-[120px]">End Date</TableHead>
                  <TableHead className="w-[100px]">Manager</TableHead>
                  <TableHead className="w-[280px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : tableData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                      No data available
                    </TableCell>
                  </TableRow>
                ) : (
                  tableData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={(e) => handleSelectionChange(row.id, e.target.checked)}
                          className="w-4 h-4 rounded border-gray-300"
                        />
                      </TableCell>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>{row.projectName}</TableCell>
                      <TableCell>
                        <Badge variant={projectTypeMap[row.projectType]?.variant || 'default'}>
                          {projectTypeMap[row.projectType]?.text || row.projectType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusMap[row.status]?.variant || 'default'}>
                          {statusMap[row.status]?.text || row.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {row.budget ? `¥${row.budget.toLocaleString()}` : '-'}
                      </TableCell>
                      <TableCell>{row.startDate}</TableCell>
                      <TableCell>{row.endDate}</TableCell>
                      <TableCell>{row.managerName || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleView(row)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(row)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                More
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {row.status !== 'completed' && (
                                <DropdownMenuItem onClick={() => handleStatusChange(row, 'completed')}>
                                  <CheckCircle2 className="w-4 h-4 mr-2" />
                                  Mark as Completed
                                </DropdownMenuItem>
                              )}
                              {row.status !== 'cancelled' && (
                                <DropdownMenuItem onClick={() => handleStatusChange(row, 'cancelled')}>
                                  <X className="w-4 h-4 mr-2" />
                                  Mark as Cancelled
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(row)}>
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
            <div className="pagination-controls flex items-center gap-4">
              <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <div className="page-numbers flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <span className="page-number text-sm text-gray-600 min-w-[32px] text-center">{page}</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= Math.ceil(total / pageSize)}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjectList;
