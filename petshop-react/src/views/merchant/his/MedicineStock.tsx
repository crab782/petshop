import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ArrowLeft, Package, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react'
import { getMedicineList, getMedicineStock, updateMedicineStock, type Medicine } from '@/api/his'
import { toast } from 'sonner'

interface StockHistory {
  date: string
  change: number
  reason: string
  balance: number
}

const MedicineStock = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const medicineId = Number(id)

  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null)
  const [stockHistory, setStockHistory] = useState<StockHistory[]>([])
  const [loading, setLoading] = useState(false)
  const [updateLoading, setUpdateLoading] = useState(false)

  const [showStockForm, setShowStockForm] = useState(false)
  const [stockData, setStockData] = useState({
    currentStock: 0,
    minStock: 0,
    maxStock: 0,
    changeAmount: 0,
    changeReason: ''
  })

  const loadMedicines = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMedicineList()
      const data = (res as any).data || []
      setMedicines(data)
      if (medicineId && data.length > 0) {
        const med = data.find((m: Medicine) => m.id === medicineId)
        if (med) {
          setSelectedMedicine(med)
        }
      }
    } catch (error) {
      console.error('获取药品列表失败:', error)
      toast.error('获取药品列表失败')
    } finally {
      setLoading(false)
    }
  }, [medicineId])

  const loadStockHistory = useCallback(async () => {
    if (!selectedMedicine) return
    
    try {
      const res = await getMedicineStock(selectedMedicine.id)
      setStockHistory((res as any).data?.history || [])
      setStockData({
        currentStock: (res as any).data?.currentStock || selectedMedicine.stock || 0,
        minStock: (res as any).data?.minStock || 20,
        maxStock: (res as any).data?.maxStock || 500,
        changeAmount: 0,
        changeReason: ''
      })
    } catch (error) {
      console.error('获取库存历史失败:', error)
      setStockHistory([])
    }
  }, [selectedMedicine])

  useEffect(() => {
    loadMedicines()
  }, [loadMedicines])

  useEffect(() => {
    loadStockHistory()
  }, [loadStockHistory])

  const handleSelectMedicine = (medicine: Medicine) => {
    setSelectedMedicine(medicine)
  }

  const handleStockIn = () => {
    if (!selectedMedicine) {
      toast.error('请先选择药品')
      return
    }
    setStockData(prev => ({ ...prev, changeAmount: Math.abs(prev.changeAmount) }))
    setShowStockForm(true)
  }

  const handleStockOut = () => {
    if (!selectedMedicine) {
      toast.error('请先选择药品')
      return
    }
    setStockData(prev => ({ ...prev, changeAmount: -Math.abs(prev.changeAmount) }))
    setShowStockForm(true)
  }

  const handleSubmitStock = async () => {
    if (!selectedMedicine) return
    if (stockData.changeAmount === 0) {
      toast.error('请输入变动数量')
      return
    }
    if (!stockData.changeReason) {
      toast.error('请输入变动原因')
      return
    }

    setUpdateLoading(true)
    try {
      const newStock = stockData.currentStock + stockData.changeAmount
      if (newStock < 0) {
        toast.error('库存不能为负数')
        return
      }
      
      await updateMedicineStock(selectedMedicine.id, { stock: newStock })
      toast.success('库存更新成功')
      setShowStockForm(false)
      loadStockHistory()
      loadMedicines()
    } catch (error) {
      console.error('库存更新失败:', error)
      toast.error('库存更新失败')
    } finally {
      setUpdateLoading(false)
    }
  }

  const handleBack = () => navigate(-1)

  const isLowStock = selectedMedicine && selectedMedicine.stock !== undefined && 
                     selectedMedicine.stock <= (stockData.minStock || 20)

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">药品库存</h2>
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 药品列表 */}
        <Card className="lg:col-span-1">
          <CardContent className="p-4">
            <h3 className="text-lg font-semibold mb-4">药品列表</h3>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-500">加载中...</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {medicines.map(medicine => (
                  <div
                    key={medicine.id}
                    className={`p-3 rounded-lg cursor-pointer border transition-colors ${
                      selectedMedicine?.id === medicine.id
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-white border-gray-200 hover:border-blue-300'
                    }`}
                    onClick={() => handleSelectMedicine(medicine)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{medicine.name}</div>
                        <div className="text-xs text-gray-500">{medicine.type}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">库存：{medicine.stock}</div>
                        {medicine.stock !== undefined && medicine.stock <= 20 && (
                          <Badge className="bg-red-100 text-red-800 text-xs">库存不足</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 库存详情 */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            {!selectedMedicine ? (
              <div className="text-center py-12 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>请选择一个药品查看库存详情</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold">
                    {selectedMedicine.name} - 库存详情
                  </h3>
                  <div className="flex gap-2">
                    <Button onClick={handleStockIn} size="sm" className="bg-green-600 text-white">
                      入库
                    </Button>
                    <Button onClick={handleStockOut} size="sm" variant="outline">
                      出库
                    </Button>
                  </div>
                </div>

                {/* 库存概览 */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <Package className="h-8 w-8 text-blue-600" />
                        <div>
                          <div className="text-sm text-gray-500">当前库存</div>
                          <div className="text-2xl font-bold">{selectedMedicine.stock}</div>
                          <div className="text-xs text-gray-500">{selectedMedicine.unit || '盒'}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className={`h-8 w-8 ${isLowStock ? 'text-red-600' : 'text-green-600'}`} />
                        <div>
                          <div className="text-sm text-gray-500">最低库存</div>
                          <div className="text-2xl font-bold">{stockData.minStock}</div>
                          <div className="text-xs text-gray-500">警戒线</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="h-8 w-8 text-purple-600" />
                        <div>
                          <div className="text-sm text-gray-500">最高库存</div>
                          <div className="text-2xl font-bold">{stockData.maxStock}</div>
                          <div className="text-xs text-gray-500">上限</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {isLowStock && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                    <div>
                      <div className="font-medium text-red-800">库存不足警告</div>
                      <div className="text-sm text-red-600">当前库存已低于最低库存，请及时补货</div>
                    </div>
                  </div>
                )}

                {/* 库存变动记录 */}
                <div>
                  <h4 className="text-md font-semibold mb-3">库存变动记录</h4>
                  {stockHistory.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      暂无库存变动记录
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>日期</TableHead>
                          <TableHead>变动数量</TableHead>
                          <TableHead>变动原因</TableHead>
                          <TableHead>变动后库存</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stockHistory.map((record, index) => (
                          <TableRow key={index}>
                            <TableCell>{record.date}</TableCell>
                            <TableCell>
                              <span className={record.change > 0 ? 'text-green-600' : 'text-red-600'}>
                                {record.change > 0 ? '+' : ''}{record.change}
                              </span>
                            </TableCell>
                            <TableCell>{record.reason}</TableCell>
                            <TableCell>{record.balance}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 库存变动表单 */}
      {showStockForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4">
                {stockData.changeAmount >= 0 ? '药品入库' : '药品出库'}
              </h3>
              <div className="space-y-4">
                <div>
                  <Label>药品名称</Label>
                  <Input value={selectedMedicine?.name || ''} disabled className="bg-gray-100" />
                </div>
                <div>
                  <Label>当前库存</Label>
                  <Input value={stockData.currentStock} disabled className="bg-gray-100" />
                </div>
                <div>
                  <Label>变动数量</Label>
                  <Input
                    type="number"
                    value={Math.abs(stockData.changeAmount)}
                    onChange={(e) => setStockData(prev => ({ 
                      ...prev, 
                      changeAmount: stockData.changeAmount >= 0 
                        ? Math.abs(Number(e.target.value)) 
                        : -Math.abs(Number(e.target.value))
                    }))}
                    placeholder="请输入数量"
                  />
                </div>
                <div>
                  <Label>变动原因</Label>
                  <select
                    value={stockData.changeReason}
                    onChange={(e) => setStockData(prev => ({ ...prev, changeReason: e.target.value }))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">请选择原因</option>
                    <option value="采购入库">采购入库</option>
                    <option value="处方使用">处方使用</option>
                    <option value="报损出库">报损出库</option>
                    <option value="盘点调整">盘点调整</option>
                    <option value="其他">其他</option>
                  </select>
                </div>
                {stockData.changeReason === '其他' && (
                  <div>
                    <Label>其他原因说明</Label>
                    <Input
                      value={stockData.changeReason}
                      onChange={(e) => setStockData(prev => ({ ...prev, changeReason: e.target.value }))}
                      placeholder="请输入具体原因"
                    />
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={() => setShowStockForm(false)}>取消</Button>
                <Button
                  onClick={handleSubmitStock}
                  disabled={updateLoading}
                  className={stockData.changeAmount >= 0 ? 'bg-green-600' : 'bg-red-600'}
                >
                  {updateLoading ? '提交中...' : '确认'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default MedicineStock
