import { useState, useMemo, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { RefreshCw, Plus, Eye } from 'lucide-react'
import { getHospitalizationList, dischargeHospitalization, type Hospitalization } from '@/api/his'
import { toast } from 'sonner'

const HospitalizationList = () => {
  const navigate = useNavigate()

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    status: '',
    startDate: '',
    endDate: ''
  })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [hospitalizationsData, setHospitalizationsData] = useState<Hospitalization[]>([])
  const [tableLoading, setTableLoading] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    hospitalized: { text: '住院中', className: 'bg-green-100 text-green-800' },
    discharged: { text: '已出院', className: 'bg-gray-100 text-gray-800' }
  }

  const fetchHospitalizations = async () => {
    setTableLoading(true)
    try {
      const res = await getHospitalizationList({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined,
        startDate: searchForm.startDate || undefined,
        endDate: searchForm.endDate || undefined
      })
      setHospitalizationsData((res as any).data.data || [])
      setTotal((res as any).data?.total || 0)
    } catch (error) {
      console.error('获取住院列表失败:', error)
      toast.error('获取住院列表失败，请稍后重试')
      setHospitalizationsData([])
    } finally {
      setTableLoading(false)
    }
  }
  const fetchHospitalizationsRef = useRef(fetchHospitalizations)
  fetchHospitalizationsRef.current = fetchHospitalizations

  const handleView = (row: Hospitalization) => {
    navigate(`/merchant/his/hospitalization/detail/${row.id}`)
  }

  const handleCreate = () => {
    navigate('/merchant/his/hospitalization/admit')
  }

  const handleDischarge = async (row: Hospitalization) => {
    if (confirm('确定要办理出院吗？')) {
      try {
        await dischargeHospitalization(row.id)
        toast.success('出院成功')
        fetchHospitalizations()
      } catch (error) {
        toast.error('出院失败')
      }
    }
  }

  const handleSearch = () => {
    setPage(1)
    fetchHospitalizations()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', status: '', startDate: '', endDate: '' })
    setPage(1)
    fetchHospitalizations()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchHospitalizations()
  }

  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize])

  useEffect(() => {
    fetchHospitalizationsRef.current()
  }, [page, pageSize, fetchHospitalizationsRef])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">住院管理</h2>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          住院登记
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
                placeholder="宠物名称/主人姓名"
                className="w-48"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">状态</label>
              <select
                value={searchForm.status}
                onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
                className="px-3 py-2 border rounded-md text-sm w-32"
              >
                <option value="">全部</option>
                <option value="hospitalized">住院中</option>
                <option value="discharged">已出院</option>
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
                    <TableHead className="w-[80px]">住院 ID</TableHead>
                    <TableHead className="w-[100px]">宠物名称</TableHead>
                    <TableHead className="w-[100px]">主人</TableHead>
                    <TableHead className="w-[100px]">房间号</TableHead>
                    <TableHead className="w-[80px]">床位号</TableHead>
                    <TableHead className="w-[120px]">入院日期</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[200px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hospitalizationsData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="text-sm">{row.id}</TableCell>
                      <TableCell className="text-sm">{row.petName}</TableCell>
                      <TableCell className="text-sm">{row.ownerName}</TableCell>
                      <TableCell className="text-sm">{row.roomNumber}</TableCell>
                      <TableCell className="text-sm">{row.bedNumber}</TableCell>
                      <TableCell className="text-sm text-gray-500">{row.admissionDate}</TableCell>
                      <TableCell className="text-sm">
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                            <Eye className="h-3 w-3 mr-1" />
                            查看
                          </Button>
                          {row.status === 'hospitalized' && (
                            <Button size="sm" variant="destructive" onClick={() => handleDischarge(row)}>
                              出院
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {hospitalizationsData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="px-4 py-12 text-center text-gray-500">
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

export default HospitalizationList
