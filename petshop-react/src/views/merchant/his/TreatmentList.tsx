import { useState, useMemo, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { RefreshCw, Plus, Eye, Edit, Check, X, Play } from 'lucide-react'
import { getTreatmentList, admitTreatment, completeTreatment, cancelTreatment, type Treatment } from '@/api/his'
import { toast } from 'sonner'

const TreatmentList = () => {
  const navigate = useNavigate()

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    treatmentType: '',
    status: '',
    startDate: '',
    endDate: ''
  })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [treatmentsData, setTreatmentsData] = useState<Treatment[]>([])
  const [tableLoading, setTableLoading] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待接诊', className: 'bg-blue-100 text-blue-800' },
    in_progress: { text: '治疗中', className: 'bg-yellow-100 text-yellow-800' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-800' },
    cancelled: { text: '已取消', className: 'bg-red-100 text-red-800' }
  }

  const treatmentTypeMap: Record<string, string> = {
    internal: '内科治疗',
    surgical: '外科治疗',
    rehabilitation: '康复治疗',
    other: '其他'
  }

  const fetchTreatments = async () => {
    setTableLoading(true)
    try {
      const res = await getTreatmentList({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        treatmentType: searchForm.treatmentType || undefined,
        status: searchForm.status || undefined,
        startDate: searchForm.startDate || undefined,
        endDate: searchForm.endDate || undefined
      })
      setTreatmentsData((res as any).data.data || [])
      setTotal((res as any).data?.total || 0)
    } catch (error) {
      console.error('获取诊疗列表失败:', error)
      toast.error('获取诊疗列表失败，请稍后重试')
      setTreatmentsData([])
    } finally {
      setTableLoading(false)
    }
  }
  const fetchTreatmentsRef = useRef(fetchTreatments)
  fetchTreatmentsRef.current = fetchTreatments

  const handleView = (row: Treatment) => {
    navigate(`/merchant/his/treatment/detail/${row.id}`)
  }

  const handleEdit = (row: Treatment) => {
    navigate(`/merchant/his/treatment/edit/${row.id}`)
  }

  const handleCreate = () => {
    navigate('/merchant/his/treatment/edit')
  }

  const handleAdmit = async (row: Treatment) => {
    if (confirm('确定要接诊该病例吗？')) {
      try {
        await admitTreatment(row.id)
        toast.success('接诊成功')
        fetchTreatments()
      } catch (error) {
        toast.error('接诊失败')
      }
    }
  }

  const handleComplete = async (row: Treatment) => {
    if (confirm('确定要完成该诊疗吗？')) {
      try {
        await completeTreatment(row.id)
        toast.success('完成诊疗')
        fetchTreatments()
      } catch (error) {
        toast.error('完成失败')
      }
    }
  }

  const handleCancel = async (row: Treatment) => {
    if (confirm('确定要取消该诊疗吗？')) {
      try {
        await cancelTreatment(row.id)
        toast.success('取消诊疗')
        fetchTreatments()
      } catch (error) {
        toast.error('取消失败')
      }
    }
  }

  const handleSearch = () => {
    setPage(1)
    fetchTreatments()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', treatmentType: '', status: '', startDate: '', endDate: '' })
    setPage(1)
    fetchTreatments()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchTreatments()
  }

  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize])

  useEffect(() => {
    fetchTreatmentsRef.current()
  }, [page, pageSize, fetchTreatmentsRef])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">诊疗管理</h2>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          新建诊疗
        </Button>
      </div>
      
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">关键字</label>
              <Input
                value={searchForm.keyword}
                onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
                placeholder="宠物名称/诊断"
                className="w-48"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">治疗类型</label>
              <select
                value={searchForm.treatmentType}
                onChange={(e) => setSearchForm(prev => ({ ...prev, treatmentType: e.target.value }))}
                className="px-3 py-2 border rounded-md text-sm w-36"
              >
                <option value="">请选择</option>
                <option value="internal">内科治疗</option>
                <option value="surgical">外科治疗</option>
                <option value="rehabilitation">康复治疗</option>
                <option value="other">其他</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">状态</label>
              <select
                value={searchForm.status}
                onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
                className="px-3 py-2 border rounded-md text-sm w-32"
              >
                <option value="">请选择</option>
                <option value="pending">待接诊</option>
                <option value="in_progress">治疗中</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">开始日期</label>
              <Input
                value={searchForm.startDate}
                onChange={(e) => setSearchForm(prev => ({ ...prev, startDate: e.target.value }))}
                type="date"
                className="w-36"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">结束日期</label>
              <Input
                value={searchForm.endDate}
                onChange={(e) => setSearchForm(prev => ({ ...prev, endDate: e.target.value }))}
                type="date"
                className="w-36"
              />
            </div>
            
            <div className="flex gap-2">
              <Button onClick={handleSearch}>搜索</Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-2" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-0">
          {tableLoading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
              <span className="ml-2 text-gray-500">加载中...</span>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">诊疗编号</TableHead>
                    <TableHead className="w-[100px]">宠物名称</TableHead>
                    <TableHead className="w-[80px]">类型</TableHead>
                    <TableHead className="w-[100px]">主人</TableHead>
                    <TableHead className="w-[100px]">治疗类型</TableHead>
                    <TableHead>诊断</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                    <TableHead className="w-[280px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {treatmentsData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="text-sm">{row.id}</TableCell>
                      <TableCell className="text-sm">{row.petName}</TableCell>
                      <TableCell className="text-sm">{row.petType}</TableCell>
                      <TableCell className="text-sm">{row.ownerName}</TableCell>
                      <TableCell className="text-sm">
                        {treatmentTypeMap[row.treatmentType] || '其他'}
                      </TableCell>
                      <TableCell className="text-sm">{row.diagnosis}</TableCell>
                      <TableCell className="text-sm">
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">{row.createTime}</TableCell>
                      <TableCell className="text-sm">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                            <Eye className="h-3 w-3 mr-1" />
                            查看
                          </Button>
                          <Button size="sm" onClick={() => handleEdit(row)}>
                            <Edit className="h-3 w-3 mr-1" />
                            编辑
                          </Button>
                          {row.status === 'pending' && (
                            <Button size="sm" variant="secondary" onClick={() => handleAdmit(row)}>
                              <Play className="h-3 w-3 mr-1" />
                              接诊
                            </Button>
                          )}
                          {row.status === 'in_progress' && (
                            <Button size="sm" variant="secondary" onClick={() => handleComplete(row)}>
                              <Check className="h-3 w-3 mr-1" />
                              完成
                            </Button>
                          )}
                          {row.status !== 'completed' && row.status !== 'cancelled' && (
                            <Button size="sm" variant="destructive" onClick={() => handleCancel(row)}>
                              <X className="h-3 w-3 mr-1" />
                              取消
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {treatmentsData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} className="px-4 py-12 text-center text-gray-500">
                        暂无数据
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              
              {total > 0 && (
                <div className="flex items-center justify-between px-4 py-4 border-t">
                  <div className="text-sm text-gray-500">
                    共 {total} 条记录
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value))
                        setPage(1)
                      }}
                      className="px-2 py-1 border rounded text-sm"
                    >
                      <option value={10}>10 条/页</option>
                      <option value={20}>20 条/页</option>
                      <option value={50}>50 条/页</option>
                    </select>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      上一页
                    </Button>
                    <span className="text-sm text-gray-600">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      下一页
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default TreatmentList
