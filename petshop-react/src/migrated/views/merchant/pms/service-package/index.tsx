// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-package/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, ShoppingCart, X, Check } from '@/migration/compat/icons'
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
} from '@/api/pms/serviceItem'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
// 服务套餐列表
const packages = ref<PmsServicePackage[]>([])
const loading = ref(false)
const selectedRows = ref<PmsServicePackage[]>([])

// 所有服务项目（用于选择）
const allServiceItems = ref<PmsServiceItem[]>([])

// 编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('添加服务套餐')
const isEdit = ref(false)
const editingId = ref<number | null>(null)

const formData = ref<ServicePackageCreateRequest & { id?: number }>({
  packageName: '',
  packageDescription: '',
  packagePrice: 0,
  originalPrice: 0,
  serviceItemIds: [],
  sortOrder: 0,
  icon: '',
  status: 1
})

const formErrors = ref<Record<string, string>>({})

// 表单验证
const validateForm = (): boolean => {
  formErrors.value = {}
  let isValid = true

  if (!formData.value.packageName) {
    formErrors.value.packageName = '请输入套餐名称'
    isValid = false
  }
  if (formData.value.packagePrice <= 0) {
    formErrors.value.packagePrice = '请输入套餐价格'
    isValid = false
  }
  if (formData.value.originalPrice <= 0) {
    formErrors.value.originalPrice = '请输入原价'
    isValid = false
  }
  if (formData.value.serviceItemIds.length === 0) {
    formErrors.value.serviceItemIds = '请至少选择一个服务项目'
    isValid = false
  }

  return isValid
}

// 获取服务套餐列表
const fetchPackages = async () => {
  loading.value = true
  try {
    packages.value = await getServicePackages()
  } catch (error) {
    toast.error('获取服务套餐列表失败')
    console.error('获取服务套餐列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取所有服务项目
const fetchServiceItems = async () => {
  try {
    allServiceItems.value = await getServiceItems(1)
  } catch (error) {
    toast.error('获取服务项目列表失败')
    console.error('获取服务项目列表失败:', error)
  }
}

// 添加服务套餐
const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加服务套餐'
  editingId.value = null
  formData.value = {
    packageName: '',
    packageDescription: '',
    packagePrice: 0,
    originalPrice: 0,
    serviceItemIds: [],
    sortOrder: 0,
    icon: '',
    status: 1
  }
  formErrors.value = {}
  dialogVisible.value = true
}

// 编辑服务套餐
const handleEdit = (row: PmsServicePackage) => {
  isEdit.value = true
  dialogTitle.value = '编辑服务套餐'
  editingId.value = row.id
  formData.value = {
    id: row.id,
    packageName: row.packageName,
    packageDescription: row.packageDescription || '',
    packagePrice: Number(row.packagePrice),
    originalPrice: Number(row.originalPrice),
    serviceItemIds: row.serviceItemIds ? JSON.parse(row.serviceItemIds) : [],
    sortOrder: row.sortOrder || 0,
    icon: row.icon || '',
    status: row.status
  }
  formErrors.value = {}
  dialogVisible.value = true
}

// 删除服务套餐
const handleDelete = async (row: PmsServicePackage) => {
  if (!confirm(`确定要删除套餐"${row.packageName}"吗？`)) return

  try {
    await deleteServicePackage(row.id)
    toast.success('删除成功')
    fetchPackages()
  } catch (error) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

// 切换套餐状态
const handleStatusChange = async (row: PmsServicePackage) => {
  try {
    await updateServicePackage(row.id, { status: row.status })
    toast.success(`${row.status === 1 ? '启用' : '禁用'}成功`)
  } catch (error) {
    toast.error('状态更新失败')
    row.status = row.status === 1 ? 0 : 1
    console.error('状态更新失败:', error)
  }
}

// 保存服务套餐
const handleSave = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    const data = {
      packageName: formData.value.packageName,
      packageDescription: formData.value.packageDescription,
      packagePrice: formData.value.packagePrice,
      originalPrice: formData.value.originalPrice,
      serviceItemIds: formData.value.serviceItemIds,
      sortOrder: formData.value.sortOrder,
      icon: formData.value.icon,
      status: formData.value.status
    }

    if (isEdit.value && editingId.value) {
      await updateServicePackage(editingId.value, data as ServicePackageUpdateRequest)
      toast.success('套餐更新成功')
    } else {
      await createServicePackage(data as ServicePackageCreateRequest)
      toast.success('套餐创建成功')
    }

    dialogVisible.value = false
    fetchPackages()
  } catch (error) {
    toast.error(isEdit.value ? '更新套餐失败' : '创建套餐失败')
    console.error('保存套餐失败:', error)
  } finally {
    loading.value = false
  }
}

// 格式化价格
const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

// 计算节省金额
const calculateSaveAmount = (pkg: PmsServicePackage) => {
  return (pkg.originalPrice - pkg.packagePrice).toFixed(2)
}

// 获取套餐包含的服务数量
const getServiceCount = (pkg: PmsServicePackage) => {
  if (!pkg.serviceItemIds) return 0
  try {
    const ids = JSON.parse(pkg.serviceItemIds)
    return Array.isArray(ids) ? ids.length : 0
  } catch {
    return 0
  }
}

// 获取套餐服务名称列表
const getServiceNames = (pkg: PmsServicePackage) => {
  if (!pkg.serviceItemIds) return []
  try {
    const ids = JSON.parse(pkg.serviceItemIds)
    if (!Array.isArray(ids)) return []
    return ids.map((id: number) => {
      const item = allServiceItems.value.find(i => i.id === id)
      return item ? item.name : '未知服务'
    })
  } catch {
    return []
  }
}

// 切换服务项目选择
const toggleServiceItem = (itemId: number) => {
  const index = formData.value.serviceItemIds.indexOf(itemId)
  if (index > -1) {
    formData.value.serviceItemIds.splice(index, 1)
  } else {
    formData.value.serviceItemIds.push(itemId)
  }
}

// 初始化
onMounted(() => {
  fetchServiceItems()
  fetchPackages()
})

    return { __jsx: () => (
<div className={"vs-uop12n pms-service-package p-6"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>服务套餐管理</h2>
<Button className={"bg-primary"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 添加套餐 </Button></div>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card>
<Dialog ><DialogContent className={"max-w-3xl max-h-[90vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-6 py-4"}><div ><h3 className={"text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500"}>基本信息</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>套餐名称 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入套餐名称"} maxLength={"100"} className={cn("", formErrors.value?.packageName ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.packageName}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>套餐描述</label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"} placeholder={"请输入套餐描述"} maxLength={"500"} rows={"3"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>套餐图片</label>
<Input placeholder={"请输入图片 URL"} /></div></div></div>
<div ><h3 className={"text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500"}>价格信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>套餐价格 
<span className={"text-red-500"}>*</span></label>
<Input type={"number"} step={"1"} min={0} className={cn("", formErrors.value?.packagePrice ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.packagePrice}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>原价 
<span className={"text-red-500"}>*</span></label>
<Input type={"number"} step={"1"} min={0} className={cn("", formErrors.value?.originalPrice ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.originalPrice}</p></div></div>
<div className={"mt-4 p-3 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm"}> 购买此套餐可节省：
{formatPrice(formData.value?.originalPrice - formData.value?.packagePrice)}</div></div>
<div ><h3 className={"text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500"}>包含服务项目</h3>
<div className={cn("", ['grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-3 border border-gray-200 rounded-md', formErrors.value?.serviceItemIds ? 'border-red-500' : ''])}>{(allServiceItems.value)?.map((item) => (<div key={item.id} onClick={(e) => { toggleServiceItem(item.id) }} className={cn("", ['flex items-center gap-2 p-2.5 border rounded-md cursor-pointer transition hover:border-blue-400 hover:bg-blue-50', formData.value?.serviceItemIds.includes(item.id) ? 'border-blue-400 bg-blue-50' : 'border-gray-200'])}><Checkbox modelValue={formData.value?.serviceItemIds.includes(item.id)} />
<div className={"flex-1 flex justify-between items-center"}><span className={"font-medium text-sm text-gray-900"}>{item.name}</span>
<span className={"text-red-600 font-semibold text-sm"}>{formatPrice(item.price)}</span></div></div>))}</div>
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.serviceItemIds}</p></div>
<div ><h3 className={"text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500"}>排序和状态</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>排序</label>
<Input type={"number"} step={"1"} min={0} placeholder={"数字越小越靠前"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<div className={"flex items-center gap-2"}><Switch modelValue={formData.value?.status === 1} onUpdate={(v) => formData.value.status = v ? 1 : 0} />
<span className={"text-sm text-gray-600"}>{formData.value?.status === 1 ? '启用' : '禁用'}</span></div></div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button className={"bg-primary"} disabled={loading.value} onClick={handleSave}>保存</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
