import { useState, useMemo, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { RefreshCw, Eye, Calendar } from 'lucide-react'
import { getOperatingRoomList, type OperatingRoom } from '@/api/his'
import { toast } from 'sonner'

const OperatingRoomList = () => {
  const navigate = useNavigate()

  const [searchForm, setSearchForm] = useState({
    status: ''
  })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [operatingRoomsData, setOperatingRoomsData] = useState<OperatingRoom[]>([])
  const [tableLoading, setTableLoading] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    available: { text: '可用', className: 'bg-green-100 text-green-800' },
    in_use: { text: '使用中', className: 'bg-yellow-100 text-yellow-800' },
    maintenance: { text: '维护中', className: 'bg-gray-100 text-gray-800' }
  }

  const fetchOperatingRooms = async () => {
    setTableLoading(true)
    try {
      const res = await getOperatingRoomList({
        page,
        pageSize,
        status: searchForm.status || undefined
      })
      setOperatingRoomsData((res as any).data.data || [])
      setTotal((res as any).data?.total || 0)
    } catch (error) {
      console.error('获取手术室列表失败:', error)
      toast.error('获取手术室列表失败，请稍后重试')
      setOperatingRoomsData([])
    } finally {
      setTableLoading(false)
    }
  }
  const fetchOperatingRoomsRef = useRef(fetchOperatingRooms)
  fetchOperatingRoomsRef.current = fetchOperatingRooms

  const handleView = (row: OperatingRoom) => {
    navigate(`/merchant/his/operating-room/detail/${row.id}`)
  }

  const handleSchedule = (row: OperatingRoom) => {
    navigate(`/merchant/his/operating-room/schedule/${row.id}`)
  }

  const handleSearch = () => {
    setPage(1)
    fetchOperatingRooms()
  }

  const handleReset = () => {
    setSearchForm({ status: '' })
    setPage(1)
    fetchOperatingRooms()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchOperatingRooms()
  }

  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize])

  useEffect(() => {
    fetchOperatingRoomsRef.current()
  }, [page, pageSize, fetchOperatingRoomsRef])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">手术室管理</h2>
      </div>
      
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">状态</label>
              <select
                value={searchForm.status}
                onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
                className="px-3 py-2 border rounded-md text-sm w-32"
              >
                <option value="">全部</option>
                <option value="available">可用</option>
                <option value="in_use">使用中</option>
                <option value="maintenance">维护中</option>
              </select>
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
                    <TableHead className="w-[80px]">手术室 ID</TableHead>
                    <TableHead className="w-[150px]">手术室名称</TableHead>
                    <TableHead className="w-[120px]">类型</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[80px] text-right">容量</TableHead>
                    <TableHead className="w-[200px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {operatingRoomsData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="text-sm">{row.id}</TableCell>
                      <TableCell className="text-sm font-medium">{row.name}</TableCell>
                      <TableCell className="text-sm">{row.type}</TableCell>
                      <TableCell className="text-sm">
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-right">{row.capacity}</TableCell>
                      <TableCell className="text-sm">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                            <Eye className="h-3 w-3 mr-1" />
                            查看
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => handleSchedule(row)}>
                            <Calendar className="h-3 w-3 mr-1" />
                            排班
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {operatingRoomsData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="px-4 py-12 text-center text-gray-500">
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

export default OperatingRoomList
