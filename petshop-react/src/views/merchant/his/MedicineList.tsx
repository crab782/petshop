import { useState, useMemo, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { RefreshCw, Plus, Eye, Edit } from 'lucide-react'
import { getMedicineList, type Medicine } from '@/api/his'
import { toast } from 'sonner'

const MedicineList = () => {
  const navigate = useNavigate()

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    type: '',
    status: ''
  })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [medicinesData, setMedicinesData] = useState<Medicine[]>([])
  const [tableLoading, setTableLoading] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    available: { text: '有货', className: 'bg-green-100 text-green-800' },
    out_of_stock: { text: '缺货', className: 'bg-red-100 text-red-800' },
    discontinued: { text: '停产', className: 'bg-gray-100 text-gray-800' }
  }

  const fetchMedicines = async () => {
    setTableLoading(true)
    try {
      const res = await getMedicineList({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined
      })
      setMedicinesData((res as any).data.data || [])
      setTotal((res as any).data?.total || 0)
    } catch (error) {
      console.error('获取药品列表失败:', error)
      toast.error('获取药品列表失败，请稍后重试')
      setMedicinesData([])
    } finally {
      setTableLoading(false)
    }
  }
  const fetchMedicinesRef = useRef(fetchMedicines)
  fetchMedicinesRef.current = fetchMedicines

  const handleView = (row: Medicine) => {
    navigate(`/merchant/his/medicine/detail/${row.id}`)
  }

  const handleEdit = (row: Medicine) => {
    navigate(`/merchant/his/medicine/edit/${row.id}`)
  }

  const handleCreate = () => {
    navigate('/merchant/his/medicine/edit')
  }

  const handleStock = (row: Medicine) => {
    navigate(`/merchant/his/medicine/stock/${row.id}`)
  }

  const handlePrescription = () => {
    navigate('/merchant/his/medicine/prescription')
  }

  const handleSearch = () => {
    setPage(1)
    fetchMedicines()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPage(1)
    fetchMedicines()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchMedicines()
  }

  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize])

  useEffect(() => {
    fetchMedicinesRef.current()
  }, [page, pageSize, fetchMedicinesRef])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">药品管理</h2>
        <div className="flex gap-2">
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            新建药品
          </Button>
          <Button variant="outline" onClick={handlePrescription}>
            处方管理
          </Button>
        </div>
      </div>
      
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">关键字</label>
              <Input
                value={searchForm.keyword}
                onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
                placeholder="药品名称"
                className="w-48"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">药品类型</label>
              <select
                value={searchForm.type}
                onChange={(e) => setSearchForm(prev => ({ ...prev, type: e.target.value }))}
                className="px-3 py-2 border rounded-md text-sm w-36"
              >
                <option value="">全部</option>
                <option value="antibiotic">抗生素</option>
                <option value="analgesic">止痛药</option>
                <option value="antiinflammatory">消炎药</option>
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
                <option value="">全部</option>
                <option value="available">有货</option>
                <option value="out_of_stock">缺货</option>
                <option value="discontinued">停产</option>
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
                    <TableHead className="w-[80px]">药品 ID</TableHead>
                    <TableHead className="w-[150px]">药品名称</TableHead>
                    <TableHead className="w-[100px]">类型</TableHead>
                    <TableHead className="w-[120px]">规格</TableHead>
                    <TableHead className="w-[100px] text-right">价格</TableHead>
                    <TableHead className="w-[80px] text-right">库存</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[200px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {medicinesData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="text-sm">{row.id}</TableCell>
                      <TableCell className="text-sm font-medium">{row.name}</TableCell>
                      <TableCell className="text-sm">{row.type}</TableCell>
                      <TableCell className="text-sm">{row.specification}</TableCell>
                      <TableCell className="text-sm text-right">¥{row.price.toFixed(2)}</TableCell>
                      <TableCell className="text-sm text-right">{row.stock}</TableCell>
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
                          <Button size="sm" onClick={() => handleEdit(row)}>
                            <Edit className="h-3 w-3 mr-1" />
                            编辑
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => handleStock(row)}>
                            库存
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {medicinesData.length === 0 && (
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

export default MedicineList
