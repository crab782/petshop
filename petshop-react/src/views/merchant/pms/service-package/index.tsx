import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Switch } from '@/components/ui/Switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Checkbox } from '@/components/ui/Checkbox'
import { Label } from '@/components/ui/Label'
import {
  getServicePackages,
  createServicePackage,
  updateServicePackage,
  deleteServicePackage,
  getServiceItems,
  type PmsServicePackage,
  type ServicePackageCreateRequest,
  type ServicePackageUpdateRequest,
  type PmsServiceItem
} from '@/api/pms'

const ServicePackagePage: React.FC = () => {
  const [packages, setPackages] = useState<PmsServicePackage[]>([])
  const [loading, setLoading] = useState(false)
  const [allServiceItems, setAllServiceItems] = useState<PmsServiceItem[]>([])

  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('添加服务套餐')
  const [isEdit, setIsEdit] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [formData, setFormData] = useState<ServicePackageCreateRequest & { id?: number }>({
    packageName: '',
    packageDescription: '',
    packagePrice: 0,
    originalPrice: 0,
    serviceItemIds: [],
    sortOrder: 0,
    icon: '',
    status: 1
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const updateField = <K extends keyof typeof formData>(field: K, value: typeof formData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    if (!formData.packageName) {
      errors.packageName = '请输入套餐名称'
      isValid = false
    }
    if (formData.packagePrice <= 0) {
      errors.packagePrice = '请输入套餐价格'
      isValid = false
    }
    if (formData.originalPrice <= 0) {
      errors.originalPrice = '请输入原价'
      isValid = false
    }
    if (formData.serviceItemIds.length === 0) {
      errors.serviceItemIds = '请至少选择一个服务项目'
      isValid = false
    }

    setFormErrors(errors)
    return isValid
  }

  const fetchPackages = async () => {
    setLoading(true)
    try {
      const res = await getServicePackages()
      const raw = res as any
      setPackages(Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [])
    } catch (error) {
      toast.error('获取服务套餐列表失败')
      console.error('获取服务套餐列表失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchPackagesRef = useRef(fetchPackages)
  fetchPackagesRef.current = fetchPackages

  const fetchServiceItems = async () => {
    try {
      const res = await getServiceItems(1)
      const raw = res as any
      setAllServiceItems(Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [])
    } catch (error) {
      toast.error('获取服务项目列表失败')
      console.error('获取服务项目列表失败:', error)
    }
  }
  const fetchServiceItemsRef = useRef(fetchServiceItems)
  fetchServiceItemsRef.current = fetchServiceItems

  useEffect(() => {
    fetchServiceItemsRef.current()
    fetchPackagesRef.current()
  }, [])

  const handleAdd = () => {
    setIsEdit(false)
    setDialogTitle('添加服务套餐')
    setEditingId(null)
    setFormData({
      packageName: '',
      packageDescription: '',
      packagePrice: 0,
      originalPrice: 0,
      serviceItemIds: [],
      sortOrder: 0,
      icon: '',
      status: 1
    })
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleEdit = (row: PmsServicePackage) => {
    setIsEdit(true)
    setDialogTitle('编辑服务套餐')
    setEditingId(row.id)
    setFormData({
      id: row.id,
      packageName: row.packageName,
      packageDescription: row.packageDescription || '',
      packagePrice: Number(row.packagePrice),
      originalPrice: Number(row.originalPrice),
      serviceItemIds: row.serviceItemIds ? JSON.parse(row.serviceItemIds) : [],
      sortOrder: row.sortOrder || 0,
      icon: row.icon || '',
      status: row.status
    })
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleDelete = async (row: PmsServicePackage) => {
    if (!confirm(`确定要删除套餐"${row.packageName}"吗？`)) return

    try {
      await deleteServicePackage(row.id)
      toast.success('删除成功')
      fetchPackagesRef.current()
    } catch (error) {
      toast.error('删除失败')
      console.error('删除失败:', error)
    }
  }

  const handleStatusChange = async (row: PmsServicePackage) => {
    const newStatus = row.status === 1 ? 0 : 1
    try {
      await updateServicePackage(row.id, { status: newStatus })
      toast.success(`${newStatus === 1 ? '启用' : '禁用'}成功`)
      setPackages(prev => prev.map(p => p.id === row.id ? { ...p, status: newStatus } : p))
    } catch (error) {
      toast.error('状态更新失败')
      console.error('状态更新失败:', error)
    }
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setLoading(true)
    try {
      const data = {
        packageName: formData.packageName,
        packageDescription: formData.packageDescription,
        packagePrice: formData.packagePrice,
        originalPrice: formData.originalPrice,
        serviceItemIds: formData.serviceItemIds,
        sortOrder: formData.sortOrder,
        icon: formData.icon,
        status: formData.status
      }

      if (isEdit && editingId) {
        await updateServicePackage(editingId, data as ServicePackageUpdateRequest)
        toast.success('套餐更新成功')
      } else {
        await createServicePackage(data as ServicePackageCreateRequest)
        toast.success('套餐创建成功')
      }

      setDialogVisible(false)
      fetchPackagesRef.current()
    } catch (error) {
      toast.error(isEdit ? '更新套餐失败' : '创建套餐失败')
      console.error('保存套餐失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return `¥${price.toFixed(2)}`
  }

  const calculateSaveAmount = (pkg: PmsServicePackage) => {
    return (pkg.originalPrice - pkg.packagePrice).toFixed(2)
  }

  const getServiceCount = (pkg: PmsServicePackage) => {
    if (!pkg.serviceItemIds) return 0
    try {
      const ids = JSON.parse(pkg.serviceItemIds)
      return Array.isArray(ids) ? ids.length : 0
    } catch {
      return 0
    }
  }

  const toggleServiceItem = (itemId: number) => {
    const currentIds = [...formData.serviceItemIds]
    const index = currentIds.indexOf(itemId)
    if (index > -1) {
      currentIds.splice(index, 1)
    } else {
      currentIds.push(itemId)
    }
    updateField('serviceItemIds', currentIds)
  }

  return (
    <div className="pms-service-package p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-900">服务套餐管理</h2>
        <Button className="bg-primary" onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-1" />
          添加套餐
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading && packages.length === 0 ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无服务套餐数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">套餐图片</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">套餐名称</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">套餐描述</th>
                    <th className="py-3 px-4 text-center text-sm font-medium text-gray-600">包含项目</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">价格</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">节省金额</th>
                    <th className="py-3 px-4 text-center text-sm font-medium text-gray-600">状态</th>
                    <th className="py-3 px-4 text-center text-sm font-medium text-gray-600">排序</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map(row => (
                    <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4">
                        {row.icon ? (
                          <img src={row.icon} alt={row.packageName} className="w-20 h-20 rounded-lg object-cover" />
                        ) : (
                          <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                            <ShoppingCart className="h-8 w-8" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900 max-w-[200px] truncate">{row.packageName}</td>
                      <td className="py-3 px-4 text-sm text-gray-700 max-w-[200px] truncate">{row.packageDescription}</td>
                      <td className="py-3 px-4 text-sm text-center">
                        <Badge variant="secondary">{getServiceCount(row)} 个</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-red-600 font-semibold text-base">{formatPrice(row.packagePrice)}</span>
                          <span className="text-gray-400 line-through text-xs">{formatPrice(row.originalPrice)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600 font-semibold">-{calculateSaveAmount(row)}</td>
                      <td className="py-3 px-4 text-center">
                        <Switch checked={row.status === 1} onCheckedChange={() => handleStatusChange(row)} />
                      </td>
                      <td className="py-3 px-4 text-sm text-center text-gray-700">{row.sortOrder || 0}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => handleEdit(row)}>
                            <Edit className="h-4 w-4 mr-1" />
                            编辑
                          </Button>
                          <Button variant="link" size="sm" className="h-auto p-0 text-red-600" onClick={() => handleDelete(row)}>
                            <Trash2 className="h-4 w-4 mr-1" />
                            删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">基本信息</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>套餐名称 <span className="text-red-500">*</span></Label>
                  <Input
                    value={formData.packageName}
                    onChange={(e) => updateField('packageName', e.target.value)}
                    placeholder="请输入套餐名称"
                    maxLength={100}
                    className={formErrors.packageName ? 'border-red-500' : ''}
                  />
                  {formErrors.packageName && <p className="text-xs text-red-500">{formErrors.packageName}</p>}
                </div>

                <div className="space-y-2">
                  <Label>套餐描述</Label>
                  <textarea
                    value={formData.packageDescription}
                    onChange={(e) => updateField('packageDescription', e.target.value)}
                    placeholder="请输入套餐描述"
                    maxLength={500}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-2">
                  <Label>套餐图片</Label>
                  <Input
                    value={formData.icon}
                    onChange={(e) => updateField('icon', e.target.value)}
                    placeholder="请输入图片 URL"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">价格信息</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>套餐价格 <span className="text-red-500">*</span></Label>
                  <Input
                    value={formData.packagePrice}
                    onChange={(e) => updateField('packagePrice', Number(e.target.value))}
                    type="number"
                    step={1}
                    min={0}
                    className={formErrors.packagePrice ? 'border-red-500' : ''}
                  />
                  {formErrors.packagePrice && <p className="text-xs text-red-500">{formErrors.packagePrice}</p>}
                </div>

                <div className="space-y-2">
                  <Label>原价 <span className="text-red-500">*</span></Label>
                  <Input
                    value={formData.originalPrice}
                    onChange={(e) => updateField('originalPrice', Number(e.target.value))}
                    type="number"
                    step={1}
                    min={0}
                    className={formErrors.originalPrice ? 'border-red-500' : ''}
                  />
                  {formErrors.originalPrice && <p className="text-xs text-red-500">{formErrors.originalPrice}</p>}
                </div>
              </div>

              {formData.originalPrice > 0 && formData.packagePrice > 0 && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm">
                  购买此套餐可节省：{formatPrice(formData.originalPrice - formData.packagePrice)}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">包含服务项目</h3>
              <div className={`grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-3 border rounded-md ${formErrors.serviceItemIds ? 'border-red-500' : 'border-gray-200'}`}>
                {allServiceItems.map(item => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2 p-2.5 border rounded-md cursor-pointer transition hover:border-blue-400 hover:bg-blue-50 ${formData.serviceItemIds.includes(item.id) ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}
                    onClick={() => toggleServiceItem(item.id)}
                  >
                    <Checkbox checked={formData.serviceItemIds.includes(item.id)} />
                    <div className="flex-1 flex justify-between items-center">
                      <span className="font-medium text-sm text-gray-900">{item.name}</span>
                      <span className="text-red-600 font-semibold text-sm">{formatPrice(item.price)}</span>
                    </div>
                  </div>
                ))}
              </div>
              {formErrors.serviceItemIds && <p className="text-xs text-red-500 mt-1">{formErrors.serviceItemIds}</p>}
            </div>

            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">排序和状态</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>排序</Label>
                  <Input
                    value={formData.sortOrder}
                    onChange={(e) => updateField('sortOrder', Number(e.target.value))}
                    type="number"
                    step={1}
                    min={0}
                    placeholder="数字越小越靠前"
                  />
                </div>

                <div className="space-y-2">
                  <Label>状态</Label>
                  <div className="flex items-center gap-2">
                    <Switch checked={formData.status === 1} onCheckedChange={(v) => updateField('status', v ? 1 : 0)} />
                    <span className="text-sm text-gray-600">{formData.status === 1 ? '启用' : '禁用'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button className="bg-primary" disabled={loading} onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServicePackagePage
