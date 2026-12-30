// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/appointment-rules/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, Clock, Calendar } from '@/migration/compat/icons'
import {
  getAppointmentRules,
  createAppointmentRule,
  updateAppointmentRule,
  deleteAppointmentRule,
  toggleAppointmentRule,
  type AppointmentRule
} from '@/api/admin/platformSetting'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Table } from '@/components/ui/table'
import { TableHeader } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table'
import { TableRow } from '@/components/ui/table'
import { TableHead } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Dialog } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'AppointmentRules'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加预约规则')
const formRef = ref()

const searchForm = reactive({
  keyword: '',
  status: ''
})

const tableData = ref<AppointmentRule[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<AppointmentRule[]>([])

const formData = reactive<AppointmentRule>({
  id: 0,
  name: '',
  description: '',
  advanceBookingDays: 1,
  cancelDeadlineHours: 2,
  maxAppointmentsPerDay: 10,
  minAppointmentInterval: 30,
  allowSameDayBooking: true,
  status: 'enabled'
})

const formErrors = reactive<Record<string, string>>({})

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      status: searchForm.status
    }
    const data = await getAppointmentRules(params)
    tableData.value = data
    pagination.total = data.length
  } catch {
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  pagination.page = 1
  loadTableData()
}

const handleAdd = () => {
  dialogTitle.value = '添加预约规则'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: AppointmentRule) => {
  dialogTitle.value = '编辑预约规则'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = async (row: AppointmentRule) => {
  if (!confirm('确定要删除该预约规则吗？')) return
  try {
    await deleteAppointmentRule(row.id)
    toast.success('删除成功')
    loadTableData()
  } catch {
    toast.error('删除失败')
  }
}

const validateForm = (): boolean => {
  formErrors.name = ''
  formErrors.advanceBookingDays = ''
  formErrors.cancelDeadlineHours = ''
  formErrors.maxAppointmentsPerDay = ''
  formErrors.minAppointmentInterval = ''
  
  let valid = true
  
  if (!formData.name.trim()) {
    formErrors.name = '请输入规则名称'
    valid = false
  } else if (formData.name.length > 100) {
    formErrors.name = '规则名称不能超过 100 个字符'
    valid = false
  }
  
  if (!formData.advanceBookingDays || formData.advanceBookingDays < 0) {
    formErrors.advanceBookingDays = '请输入提前预约天数'
    valid = false
  }
  
  if (!formData.cancelDeadlineHours || formData.cancelDeadlineHours < 0) {
    formErrors.cancelDeadlineHours = '请输入取消截止时间'
    valid = false
  }
  
  if (!formData.maxAppointmentsPerDay || formData.maxAppointmentsPerDay <= 0) {
    formErrors.maxAppointmentsPerDay = '请输入每日最大预约数'
    valid = false
  }
  
  if (!formData.minAppointmentInterval || formData.minAppointmentInterval <= 0) {
    formErrors.minAppointmentInterval = '请输入最小预约间隔'
    valid = false
  }
  
  return valid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (formData.id) {
      await updateAppointmentRule(formData.id, formData)
      toast.success('更新成功')
    } else {
      await createAppointmentRule(formData)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    loadTableData()
  } catch {
    toast.error('操作失败')
  }
}

const handleToggleStatus = async (row: AppointmentRule) => {
  try {
    await toggleAppointmentRule(row.id)
    toast.success('状态更新成功')
    loadTableData()
  } catch {
    toast.error('状态更新失败')
  }
}

const handleSelectionChange = (row: AppointmentRule, isSelected: boolean) => {
  if (isSelected) {
    selectedRows.value.push(row)
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updateAppointmentRule(row.id, { status: 'enabled' })))
    toast.success('批量启用成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  try {
    await Promise.all(selectedRows.value.map(row => updateAppointmentRule(row.id, { status: 'disabled' })))
    toast.success('批量禁用成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择数据')
    return
  }
  if (!confirm('确定要删除选中的预约规则吗？')) return
  try {
    await Promise.all(selectedRows.value.map(row => deleteAppointmentRule(row.id)))
    toast.success('批量删除成功')
    loadTableData()
  } catch {
    toast.error('批量操作失败')
  }
}

const resetForm = () => {
  Object.assign(formData, {
    id: 0,
    name: '',
    description: '',
    advanceBookingDays: 1,
    cancelDeadlineHours: 2,
    maxAppointmentsPerDay: 10,
    minAppointmentInterval: 30,
    allowSameDayBooking: true,
    status: 'enabled'
  })
  formErrors.name = ''
  formErrors.advanceBookingDays = ''
  formErrors.cancelDeadlineHours = ''
  formErrors.maxAppointmentsPerDay = ''
  formErrors.minAppointmentInterval = ''
}

const getStatusBadgeVariant = (status: string) => {
  return status === 'enabled' ? 'default' : 'destructive'
}

const getStatusText = (status: string) => {
  return status === 'enabled' ? '启用' : '禁用'
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-pv6hus p-5"}><div className={"flex flex-col gap-5"}><Card ><div className={"flex items-center justify-between p-4"}><h2 className={"text-2xl font-bold text-gray-900"}>预约规则管理</h2>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 添加预约规则 </Button></div></Card>
<Card ><div className={"p-4"}><div className={"flex flex-wrap gap-3 mb-4"}><div className={"flex items-center gap-2"}><Search className={"w-4 h-4 text-gray-400"} />
<Input className={"w-50"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"请输入规则名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Select className={"w-30"} value={searchForm.status} onValueChange={(v) => { searchForm.status = v }} placeholder={"状态"}><SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></Select>
<Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div>
<div className={"flex gap-2 mb-4"}><Button variant={"outline"} onClick={handleBatchEnable} disabled={selectedRows.value?.length === 0}> 批量启用 </Button>
<Button variant={"outline"} onClick={handleBatchDisable} disabled={selectedRows.value?.length === 0}> 批量禁用 </Button>
<Button variant={"destructive"} onClick={handleBatchDelete} disabled={selectedRows.value?.length === 0}> 批量删除 </Button></div>
<div className={"overflow-x-auto"}><Table ><TableHeader ><TableRow ><TableHead className={"w-12"}><Checkbox onChange={(e) => { (checked: boolean) => {
                      if (checked) {
                        selectedRows.value.value = [...tableData]
                      } else {
                        selectedRows.value.value = []
                      }
                    } }} /></TableHead>
<TableHead className={"w-16"}>ID</TableHead>
<TableHead >规则名称</TableHead>
<TableHead >描述</TableHead>
<TableHead >提前预约</TableHead>
<TableHead >取消截止</TableHead>
<TableHead >每日限额</TableHead>
<TableHead >最小间隔</TableHead>
<TableHead >当日预约</TableHead>
<TableHead className={"w-20"}>状态</TableHead>
<TableHead className={"w-40"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={selectedRows.value?.some(r => r.id === row.id)} onChange={(e) => { (checked: boolean) => handleSelectionChange(row, checked) }} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell className={"max-w-40 truncate"} title={row.description}>{row.description}</TableCell>
<TableCell ><div className={"flex items-center gap-1"}><Calendar className={"w-4 h-4 text-gray-400"} />
 
{row.advanceBookingDays}
 天 </div></TableCell>
<TableCell ><div className={"flex items-center gap-1"}><Clock className={"w-4 h-4 text-gray-400"} />
 
{row.cancelDeadlineHours}
 小时 </div></TableCell>
<TableCell >{row.maxAppointmentsPerDay}</TableCell>
<TableCell >{row.minAppointmentInterval}
 分钟</TableCell>
<TableCell ><Switch checked={row.allowSameDayBooking} disabled={true} /></TableCell>
<TableCell ><Badge variant={getStatusBadgeVariant(row.status)}>{getStatusText(row.status)}</Badge></TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>{row.status === 'enabled' ? '禁用' : '启用'}</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></TableCell></TableRow>))}</TableBody></Table></div>
<div className={"flex justify-between items-center mt-4 pt-4 border-t"}><span className={"text-sm text-gray-500"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2"}><Select className={"w-20"} value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onChange={loadTableData}><SelectItem value={"10"}>10/页</SelectItem>
<SelectItem value={"20"}>20/页</SelectItem>
<SelectItem value={"50"}>50/页</SelectItem>
<SelectItem value={"100"}>100/页</SelectItem></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { () => { pagination.page--; loadTableData() } }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { () => { pagination.page++; loadTableData() } }}> 下一页 </Button></div></div></div></Card></div>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }} onClose={resetForm}><div className={"fixed inset-0 z-50 flex items-center justify-center bg-black/50"}><div className={"bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"}><div className={"p-6 border-b"}><h3 className={"text-lg font-semibold text-gray-900"}>{dialogTitle.value}</h3></div>
<div className={"p-6 space-y-4"}><div ><Label >规则名称</Label>
<Input value={formData.name ?? ''} onChange={(e) => { formData.name = e.target?.value ?? e }} placeholder={"请输入规则名称"} maxLength={"100"} className={cn("", formErrors.name ? 'border-red-500' : '')} />
{formErrors.name ? (<p className={"text-sm text-red-500 mt-1"}>{formErrors.name}</p>) : null}</div>
<div ><Label >描述</Label>
<textarea className={"w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"} value={formData.description ?? ''} onChange={(e) => { formData.description = e.target.value }} placeholder={"请输入规则描述"} rows={"3"} maxLength={"500"} /></div>
<div className={"border-t pt-4"}><div className={"flex items-center gap-2 mb-4"}><Calendar className={"w-4 h-4"} />
<h4 className={"text-base font-semibold text-gray-900"}>预约设置</h4></div>
<div className={"space-y-3"}><div ><Label >提前预约天数</Label>
<div className={"flex items-center gap-2"}><input type={"number"} value={formData.advanceBookingDays ?? ''} onChange={(e) => { formData.advanceBookingDays = e.target.value }} min={0} max={30} className={cn("w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", formErrors.advanceBookingDays ? 'border-red-500' : 'border')} />
<span className={"text-sm text-gray-500"}>天</span></div>
{formErrors.advanceBookingDays ? (<p className={"text-sm text-red-500 mt-1"}>{formErrors.advanceBookingDays}</p>) : null}
<p className={"text-xs text-gray-500 mt-1"}>用户需要提前多少天预约</p></div>
<div ><Label >取消截止时间</Label>
<div className={"flex items-center gap-2"}><input type={"number"} value={formData.cancelDeadlineHours ?? ''} onChange={(e) => { formData.cancelDeadlineHours = e.target.value }} min={0} max={72} className={cn("w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", formErrors.cancelDeadlineHours ? 'border-red-500' : 'border')} />
<span className={"text-sm text-gray-500"}>小时</span></div>
{formErrors.cancelDeadlineHours ? (<p className={"text-sm text-red-500 mt-1"}>{formErrors.cancelDeadlineHours}</p>) : null}
<p className={"text-xs text-gray-500 mt-1"}>预约开始前多少小时可以取消</p></div>
<div ><Label >每日最大预约数</Label>
<div className={"flex items-center gap-2"}><input type={"number"} value={formData.maxAppointmentsPerDay ?? ''} onChange={(e) => { formData.maxAppointmentsPerDay = e.target.value }} min={1} max={100} className={cn("w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", formErrors.maxAppointmentsPerDay ? 'border-red-500' : 'border')} />
<span className={"text-sm text-gray-500"}>次</span></div>
{formErrors.maxAppointmentsPerDay ? (<p className={"text-sm text-red-500 mt-1"}>{formErrors.maxAppointmentsPerDay}</p>) : null}
<p className={"text-xs text-gray-500 mt-1"}>每天最多允许的预约次数</p></div>
<div ><Label >最小预约间隔</Label>
<div className={"flex items-center gap-2"}><input type={"number"} value={formData.minAppointmentInterval ?? ''} onChange={(e) => { formData.minAppointmentInterval = e.target.value }} min={15} max={240} className={cn("w-full rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", formErrors.minAppointmentInterval ? 'border-red-500' : 'border')} />
<span className={"text-sm text-gray-500"}>分钟</span></div>
{formErrors.minAppointmentInterval ? (<p className={"text-sm text-red-500 mt-1"}>{formErrors.minAppointmentInterval}</p>) : null}
<p className={"text-xs text-gray-500 mt-1"}>两次预约之间的最小时间间隔</p></div>
<div className={"flex items-center gap-2"}><Switch modelValue={formData.allowSameDayBooking} onUpdate={(v) => { formData.allowSameDayBooking = v }} />
<Label >允许当日预约</Label>
<span className={"text-xs text-gray-500"}>允许用户预约当天的服务</span></div></div></div>
<div className={"border-t pt-4"}><div className={"flex items-center gap-2 mb-4"}><h4 className={"text-base font-semibold text-gray-900"}>其他设置</h4></div>
<div className={"flex items-center gap-2"}><Label >状态</Label>
<Select className={"w-30"} value={formData.status} onValueChange={(v) => { formData.status = v }}><SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></Select></div></div></div>
<div className={"p-6 border-t flex justify-end gap-2"}><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></div></div></div></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
