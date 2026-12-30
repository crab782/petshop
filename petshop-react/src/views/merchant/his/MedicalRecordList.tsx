import { useState, useMemo, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Printer, Download, RefreshCw, Plus, Eye, Edit, Trash2 } from 'lucide-react'
import { getMedicalRecordList, deleteMedicalRecord, type MedicalRecord } from '@/api/his'
import { exportMerchantMedicalRecords } from '@/api/merchant-medical'
import { toast } from 'sonner'

const MedicalRecordList = () => {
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
  const [recordsData, setRecordsData] = useState<MedicalRecord[]>([])
  const [tableLoading, setTableLoading] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    initial: { text: '初诊', className: 'bg-blue-100 text-blue-800' },
    treatment: { text: '治疗中', className: 'bg-yellow-100 text-yellow-800' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-800' },
    archived: { text: '已归档', className: 'bg-gray-100 text-gray-800' }
  }

  const fetchRecords = async () => {
    setTableLoading(true)
    try {
      const res = await getMedicalRecordList({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined,
        startDate: searchForm.startDate || undefined,
        endDate: searchForm.endDate || undefined
      })
      setRecordsData((res as any).data.data || [])
      setTotal((res as any).data?.total || 0)
    } catch (error) {
      console.error('获取病历列表失败:', error)
      toast.error('获取病历列表失败，请稍后重试')
      setRecordsData([])
    } finally {
      setTableLoading(false)
    }
  }
  const fetchRecordsRef = useRef(fetchRecords)
  fetchRecordsRef.current = fetchRecords

  const handleView = (row: MedicalRecord) => {
    navigate(`/merchant/his/medical-record/detail/${row.id}`)
  }

  const handleEdit = (row: MedicalRecord) => {
    navigate(`/merchant/his/medical-record/edit/${row.id}`)
  }

  const handleCreate = () => {
    navigate('/merchant/his/medical-record/edit')
  }

  const handleDelete = (row: MedicalRecord) => {
    if (confirm('确定要删除该病历吗？')) {
      deleteMedicalRecord(row.id)
        .then(() => {
          toast.success('删除成功')
          fetchRecords()
        })
        .catch(() => {
          toast.error('删除失败')
        })
    }
  }

  const handlePrint = (row: MedicalRecord) => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      toast.error('无法打开打印窗口，请检查浏览器设置')
      return
    }
    
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>病历打印 - ${row.petName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { text-align: center; color: #333; }
          .info { margin: 20px 0; }
          .info-item { margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          .section { margin-top: 30px; border-top: 2px solid #333; padding-top: 15px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background-color: #f5f5f5; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <h1>宠物病历</h1>
        <div class="info">
          <div class="info-item"><span class="label">病历编号：</span>${row.id}</div>
          <div class="info-item"><span class="label">宠物名称：</span>${row.petName}</div>
          <div class="info-item"><span class="label">宠物类型：</span>${row.petType}</div>
          <div class="info-item"><span class="label">主人姓名：</span>${row.ownerName}</div>
          <div class="info-item"><span class="label">创建时间：</span>${row.createTime}</div>
          <div class="info-item"><span class="label">状态：</span>${statusMap[row.status]?.text || row.status}</div>
        </div>
        <div class="section">
          <h2>诊断信息</h2>
          <p><span class="label">诊断结果：</span>${row.diagnosis || '暂无'}</p>
        </div>
        <div class="section">
          <h2>治疗方案</h2>
          <p>${row.treatmentPlan || '暂无'}</p>
        </div>
        <div class="no-print" style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer;">打印</button>
          <button onclick="window.close()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; margin-left: 10px;">关闭</button>
        </div>
      </body>
      </html>
    `
    
    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  const handleExport = async () => {
    try {
      const params: Record<string, any> = {}
      if (searchForm.keyword) params.keyword = searchForm.keyword
      if (searchForm.status) params.status = searchForm.status
      if (searchForm.startDate) params.startDate = searchForm.startDate
      if (searchForm.endDate) params.endDate = searchForm.endDate
      
      const response = await exportMerchantMedicalRecords(params)
      const blob = response as unknown as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `病历导出_${new Date().toLocaleDateString()}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('导出成功')
    } catch (error) {
      console.error('导出失败:', error)
      toast.error('导出失败，请重试')
    }
  }

  const handleSearch = () => {
    setPage(1)
    fetchRecords()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', status: '', startDate: '', endDate: '' })
    setPage(1)
    fetchRecords()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchRecords()
  }

  const totalPages = useMemo(() => Math.ceil(total / pageSize), [total, pageSize])

  useEffect(() => {
    fetchRecordsRef.current()
  }, [page, pageSize, fetchRecordsRef])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">病历管理</h2>
        <div className="flex gap-2">
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            新建病历
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            导出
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
                placeholder="宠物名称/主人姓名"
                className="w-48"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">状态</label>
              <select
                value={searchForm.status}
                onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
                className="px-3 py-2 border rounded-md text-sm w-32"
              >
                <option value="">请选择</option>
                <option value="initial">初诊</option>
                <option value="treatment">治疗中</option>
                <option value="completed">已完成</option>
                <option value="archived">已归档</option>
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
                    <TableHead className="w-[100px]">病历编号</TableHead>
                    <TableHead className="w-[100px]">宠物名称</TableHead>
                    <TableHead className="w-[80px]">宠物类型</TableHead>
                    <TableHead className="w-[100px]">主人姓名</TableHead>
                    <TableHead>主诉</TableHead>
                    <TableHead>初步诊断</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[160px]">创建时间</TableHead>
                    <TableHead className="w-[280px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recordsData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="text-sm">{row.id}</TableCell>
                      <TableCell className="text-sm">{row.petName}</TableCell>
                      <TableCell className="text-sm">{row.petType}</TableCell>
                      <TableCell className="text-sm">{row.ownerName}</TableCell>
                      <TableCell className="text-sm">{row.chiefComplaint}</TableCell>
                      <TableCell className="text-sm">{row.initialDiagnosis}</TableCell>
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
                          <Button size="sm" variant="secondary" onClick={() => handlePrint(row)}>
                            <Printer className="h-3 w-3 mr-1" />
                            打印
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                            <Trash2 className="h-3 w-3 mr-1" />
                            删除
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {recordsData.length === 0 && (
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

export default MedicalRecordList
