import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Plus, Eye, Printer, RefreshCw, Download } from 'lucide-react'
import { getPrescriptionList, createPrescription, type Medicine } from '@/api/his'
import { getMedicineList } from '@/api/his'
import { toast } from 'sonner'

interface PrescriptionItem {
  medicineId: number
  medicineName: string
  specification: string
  quantity: number
  usage: string
  dosage: string
}

interface Prescription {
  id?: number
  petId: number
  petName: string
  petType: string
  ownerId: number
  ownerName: string
  ownerPhone: string
  diagnosis: string
  items: PrescriptionItem[]
  totalAmount: number
  status: 'pending' | 'dispensed' | 'completed' | 'cancelled'
  createTime: string
  doctorName: string
}

const MedicinePrescription = () => {
  const navigate = useNavigate()

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<Partial<Prescription>>({
    petId: undefined,
    petName: '',
    petType: '',
    ownerId: undefined,
    ownerName: '',
    ownerPhone: '',
    diagnosis: '',
    items: [],
    totalAmount: 0,
    status: 'pending',
    doctorName: ''
  })

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待发药', className: 'bg-blue-100 text-blue-800' },
    dispensed: { text: '已发药', className: 'bg-yellow-100 text-yellow-800' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-800' },
    cancelled: { text: '已取消', className: 'bg-red-100 text-red-800' }
  }

  const loadPrescriptions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPrescriptionList({
        page,
        pageSize,
        keyword: searchKeyword || undefined,
        status: statusFilter || undefined
      })
      const data = (res as any).data
      setPrescriptions(data.data || [])
      setTotal(data.total || 0)
    } catch (error) {
      console.error('获取处方列表失败:', error)
      toast.error('获取处方列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchKeyword, statusFilter])

  const loadMedicines = useCallback(async () => {
    try {
      const res = await getMedicineList()
      setMedicines((res as any).data || [])
    } catch (error) {
      console.error('获取药品列表失败:', error)
    }
  }, [])

  useEffect(() => {
    loadPrescriptions()
  }, [loadPrescriptions])

  useEffect(() => {
    loadMedicines()
  }, [loadMedicines])

  const handleSearch = () => {
    setPage(1)
    loadPrescriptions()
  }

  const handleReset = () => {
    setSearchKeyword('')
    setStatusFilter('')
    setPage(1)
    loadPrescriptions()
  }

  const handleCreate = () => {
    setFormData({
      petId: undefined,
      petName: '',
      petType: '',
      ownerId: undefined,
      ownerName: '',
      ownerPhone: '',
      diagnosis: '',
      items: [],
      totalAmount: 0,
      status: 'pending',
      doctorName: ''
    })
    setShowForm(true)
  }

  const handleAddMedicine = () => {
    setFormData(prev => ({
      ...prev,
      items: [...(prev.items || []), {
        medicineId: 0,
        medicineName: '',
        specification: '',
        quantity: 1,
        usage: '',
        dosage: ''
      }]
    }))
  }

  const handleUpdateItem = (index: number, field: keyof PrescriptionItem, value: any) => {
    setFormData(prev => {
      const newItems = [...(prev.items || [])]
      newItems[index] = { ...newItems[index], [field]: value }
      
      // 当药品改变时，自动填充规格
      if (field === 'medicineId') {
        const medicine = medicines.find(m => m.id === Number(value))
        if (medicine) {
          newItems[index] = {
            ...newItems[index],
            medicineName: medicine.name,
            specification: medicine.specification || ''
          }
        }
      }
      
      return { ...prev, items: newItems }
    })
  }

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items?.filter((_, i) => i !== index) || []
    }))
  }

  const calculateTotal = () => {
    const total = formData.items?.reduce((sum, item) => {
      const medicine = medicines.find(m => m.id === item.medicineId)
      return sum + (medicine?.price || 0) * item.quantity
    }, 0) || 0
    setFormData(prev => ({ ...prev, totalAmount: total }))
  }

  useEffect(() => {
    calculateTotal()
  }, [formData.items, medicines])

  const handleSubmit = async () => {
    if (!formData.petName || !formData.ownerName || !formData.ownerPhone) {
      toast.error('请填写宠物和主人信息')
      return
    }
    if (!formData.diagnosis) {
      toast.error('请填写诊断结果')
      return
    }
    if (!formData.items || formData.items.length === 0) {
      toast.error('请至少添加一种药品')
      return
    }
    if (formData.items.some(item => !item.medicineId || item.quantity <= 0)) {
      toast.error('请完善药品信息')
      return
    }

    try {
      await createPrescription(formData)
      toast.success('处方创建成功')
      setShowForm(false)
      loadPrescriptions()
    } catch (error) {
      console.error('创建处方失败:', error)
      toast.error('创建处方失败')
    }
  }

  const [viewingPrescription, setViewingPrescription] = useState<Prescription | null>(null)

  const handleView = (prescription: Prescription) => {
    setViewingPrescription(prescription)
  }

  const closeViewModal = () => {
    setViewingPrescription(null)
  }

  const handlePrint = (prescription: Prescription) => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      toast.error('无法打开打印窗口')
      return
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>处方 - ${prescription.petName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { text-align: center; }
          .info { margin: 20px 0; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background-color: #f5f5f5; }
        </style>
      </head>
      <body>
        <h1>宠物处方单</h1>
        <div class="info">
          <p><strong>处方编号：</strong>${prescription.id}</p>
          <p><strong>宠物名称：</strong>${prescription.petName}</p>
          <p><strong>主人姓名：</strong>${prescription.ownerName}</p>
          <p><strong>诊断结果：</strong>${prescription.diagnosis}</p>
          <p><strong>开方医生：</strong>${prescription.doctorName}</p>
          <p><strong>开方时间：</strong>${prescription.createTime}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>药品名称</th>
              <th>规格</th>
              <th>数量</th>
              <th>用法</th>
              <th>用量</th>
            </tr>
          </thead>
          <tbody>
            ${prescription.items.map(item => `
              <tr>
                <td>${item.medicineName}</td>
                <td>${item.specification}</td>
                <td>${item.quantity}</td>
                <td>${item.usage}</td>
                <td>${item.dosage}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="margin-top: 20px; text-align: right;">
          <p><strong>总金额：¥${prescription.totalAmount.toFixed(2)}</strong></p>
        </div>
      </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">处方管理</h2>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          新建处方
        </Button>
      </div>

      {/* 筛选条件 */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <Label>关键字</Label>
              <Input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="宠物名称/主人姓名"
                className="w-48"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <div className="space-y-2">
              <Label>状态</Label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border rounded-md text-sm w-32"
              >
                <option value="">全部</option>
                <option value="pending">待发药</option>
                <option value="dispensed">已发药</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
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

      {/* 处方列表 */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : prescriptions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              暂无处方记录
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>处方编号</TableHead>
                  <TableHead>宠物名称</TableHead>
                  <TableHead>主人</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead>药品数量</TableHead>
                  <TableHead>总金额</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>开方时间</TableHead>
                  <TableHead className="w-[200px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prescriptions.map((prescription) => (
                  <TableRow key={prescription.id}>
                    <TableCell>{prescription.id}</TableCell>
                    <TableCell>{prescription.petName}</TableCell>
                    <TableCell>{prescription.ownerName}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{prescription.diagnosis}</TableCell>
                    <TableCell>{prescription.items?.length || 0}</TableCell>
                    <TableCell>¥{prescription.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge className={statusMap[prescription.status]?.className}>
                        {statusMap[prescription.status]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell>{prescription.createTime}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleView(prescription)}>
                          <Eye className="h-3 w-3 mr-1" />
                          查看
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handlePrint(prescription)}>
                          <Printer className="h-3 w-3 mr-1" />
                          打印
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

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
        </CardContent>
      </Card>

      {/* 处方详情弹窗 */}
      {viewingPrescription && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
          <Card className="w-full max-w-3xl mx-4 my-8">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">处方详情</h3>
                <Button variant="outline" size="sm" onClick={closeViewModal}>关闭</Button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">处方编号</span>
                    <p className="font-medium">{viewingPrescription.id}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">开方时间</span>
                    <p className="font-medium">{viewingPrescription.createTime}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">宠物名称</span>
                    <p className="font-medium">{viewingPrescription.petName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">宠物类型</span>
                    <p className="font-medium">{viewingPrescription.petType}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">主人姓名</span>
                    <p className="font-medium">{viewingPrescription.ownerName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">联系电话</span>
                    <p className="font-medium">{viewingPrescription.ownerPhone}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">开方医生</span>
                    <p className="font-medium">{viewingPrescription.doctorName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">状态</span>
                    <Badge className={statusMap[viewingPrescription.status]?.className}>
                      {statusMap[viewingPrescription.status]?.text}
                    </Badge>
                  </div>
                </div>

                <div>
                  <span className="text-sm text-gray-500">诊断结果</span>
                  <p className="mt-1 p-3 bg-gray-50 rounded">{viewingPrescription.diagnosis}</p>
                </div>

                <div>
                  <span className="text-sm text-gray-500">药品清单</span>
                  <div className="mt-2 border rounded">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>药品名称</TableHead>
                          <TableHead>规格</TableHead>
                          <TableHead>数量</TableHead>
                          <TableHead>用法</TableHead>
                          <TableHead>用量</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {viewingPrescription.items?.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{item.medicineName}</TableCell>
                            <TableCell>{item.specification}</TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>{item.usage}</TableCell>
                            <TableCell>{item.dosage}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-lg font-semibold">总金额：¥{viewingPrescription.totalAmount?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 新建处方表单 */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
          <Card className="w-full max-w-4xl mx-4 my-8">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4">新建处方</h3>
              
              {/* 宠物和主人信息 */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <Label>宠物名称 *</Label>
                  <Input
                    value={formData.petName || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, petName: e.target.value }))}
                    placeholder="请输入宠物名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>宠物类型</Label>
                  <Input
                    value={formData.petType || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, petType: e.target.value }))}
                    placeholder="例如：猫、狗"
                  />
                </div>
                <div className="space-y-2">
                  <Label>主人姓名 *</Label>
                  <Input
                    value={formData.ownerName || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, ownerName: e.target.value }))}
                    placeholder="请输入主人姓名"
                  />
                </div>
                <div className="space-y-2">
                  <Label>联系电话 *</Label>
                  <Input
                    value={formData.ownerPhone || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, ownerPhone: e.target.value }))}
                    placeholder="请输入联系电话"
                  />
                </div>
              </div>

              {/* 诊断结果 */}
              <div className="space-y-2 mb-4">
                <Label>诊断结果 *</Label>
                <textarea
                  value={formData.diagnosis || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, diagnosis: e.target.value }))}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="请输入诊断结果"
                  rows={2}
                />
              </div>

              {/* 药品列表 */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <Label>药品清单 *</Label>
                  <Button size="sm" variant="outline" onClick={handleAddMedicine}>
                    <Plus className="h-3 w-3 mr-1" />
                    添加药品
                  </Button>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {formData.items?.map((item, index) => (
                    <div key={index} className="flex gap-2 items-start p-2 border rounded">
                      <select
                        value={item.medicineId}
                        onChange={(e) => handleUpdateItem(index, 'medicineId', e.target.value)}
                        className="flex-1 px-2 py-1 border rounded text-sm"
                      >
                        <option value="">选择药品</option>
                        {medicines.map(med => (
                          <option key={med.id} value={med.id}>
                            {med.name} ({med.specification})
                          </option>
                        ))}
                      </select>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleUpdateItem(index, 'quantity', Number(e.target.value))}
                        placeholder="数量"
                        className="w-20"
                        min={1}
                      />
                      <Input
                        value={item.usage}
                        onChange={(e) => handleUpdateItem(index, 'usage', e.target.value)}
                        placeholder="用法"
                        className="w-24"
                      />
                      <Input
                        value={item.dosage}
                        onChange={(e) => handleUpdateItem(index, 'dosage', e.target.value)}
                        placeholder="用量"
                        className="w-24"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRemoveItem(index)}
                      >
                        删除
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 总金额 */}
              <div className="text-right mb-4">
                <span className="text-lg font-semibold">总金额：¥{formData.totalAmount?.toFixed(2) || '0.00'}</span>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowForm(false)}>取消</Button>
                <Button onClick={handleSubmit} className="bg-blue-600 text-white">
                  确认创建
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default MedicinePrescription
