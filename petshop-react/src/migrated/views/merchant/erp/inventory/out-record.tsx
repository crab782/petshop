// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/inventory/out-record.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, Plus, Edit, Trash2, RefreshCw, Package } from '@/migration/compat/icons'
import { getOutboundRecords, addOutboundRecord, updateOutboundRecord, deleteOutboundRecord } from '@/api/merchant/erp/inventory'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import dayjs from 'dayjs'

export const OutRecord = OutRecordPage
export default function OutRecordPage() {
  const __vm = useCompatSetup(() => {
interface OutboundRecord {
  id: number
  productName: string
  quantity: number
  unit: string
  operatorName: string
  purpose: string
  outboundTime: string
  remark: string
}

const recordList = ref<OutboundRecord[]>([])
const loading = ref(false)
const searchQuery = ref('')
const page = ref(1)
const size = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentRecord = ref<OutboundRecord | null>(null)

const form = ref({
  productName: '',
  quantity: 0,
  unit: '件',
  purpose: '',
  remark: ''
})

const filteredRecords = computed(() => {
  if (!searchQuery.value) return recordList.value
  const query = searchQuery.value.toLowerCase()
  return recordList.value.filter(item =>
    item.productName.toLowerCase().includes(query) ||
    item.operatorName.toLowerCase().includes(query) ||
    item.purpose.toLowerCase().includes(query)
  )
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * size.value
  return filteredRecords.value.slice(start, start + size.value)
})

const fetchRecords = async () => {
  loading.value = true
  try {
    const res = await getOutboundRecords()
    recordList.value = res || []
    total.value = recordList.value.length
  } catch (error) {
    console.error('获取出库记录失败:', error)
    toast.error('获取出库记录失败')
    recordList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
}

const handleAdd = () => {
  isEdit.value = false
  currentRecord.value = null
  form.value = {
    productName: '',
    quantity: 0,
    unit: '件',
    purpose: '',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: OutboundRecord) => {
  isEdit.value = true
  currentRecord.value = row
  form.value = {
    productName: row.productName,
    quantity: row.quantity,
    unit: row.unit,
    purpose: row.purpose,
    remark: row.remark
  }
  dialogVisible.value = true
}

const handleDelete = async (row: OutboundRecord) => {
  try {
    await deleteOutboundRecord(row.id)
    toast.success('删除成功')
    fetchRecords()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败')
  }
}

const submitForm = async () => {
  try {
    if (isEdit.value && currentRecord.value) {
      await updateOutboundRecord(currentRecord.value.id, form.value)
      toast.success('更新成功')
    } else {
      await addOutboundRecord(form.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    fetchRecords()
  } catch (error) {
    console.error('提交失败:', error)
    toast.error('操作失败')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  currentRecord.value = null
}

onMounted(() => {
  fetchRecords()
})

    return { __jsx: () => (
<div className={"vs-2f163q p-6 space-y-6"}><Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-4"}><h3 className={"text-lg font-semibold text-gray-900 flex items-center gap-2"}><Package className={"h-5 w-5 text-orange-500"} />
 商品出库记录 </h3>
<Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 新增出库 </Button></div>
<div className={"flex gap-4 mb-4"}><div className={"relative flex-1"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"搜索商品名称、操作人..."} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Button variant={"outline"} onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={fetchRecords}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></div>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-16"}>ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>商品名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-24"}>数量</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-20"}>单位</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-32"}>操作人</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>用途</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-44"}>出库时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-40"}>操作</th></tr></thead>
<tbody >{paginatedList.value?.length === 0 && !loading.value ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"8"}>暂无出库记录</td></tr>) : null}
{(paginatedList.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm text-gray-500"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.productName}</td>
<td className={"px-4 py-3 text-sm font-medium text-orange-600"}>{row.quantity}</td>
<td className={"px-4 py-3 text-sm"}>{row.unit}</td>
<td className={"px-4 py-3 text-sm"}>{row.operatorName}</td>
<td className={"px-4 py-3 text-sm"}>{row.purpose}</td>
<td className={"px-4 py-3 text-sm"}>{dayjs(row.outboundTime).format('YYYY-MM-DD HH:mm')}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{total.value}
 条记录</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { page.value-- }}>上一页</Button>
<span className={"px-3 py-1 text-sm"}>{page.value}
 / 
{Math.ceil(total.value / size.value) || 1}</span>
<Button variant={"outline"} size={"sm"} disabled={page.value >= Math.ceil(total.value / size.value)} onClick={(e) => { page.value++ }}>下一页</Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >{isEdit.value ? '编辑出库记录' : '新增出库记录'}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>商品名称</label>
<Input value={form.value?.productName ?? ''} onChange={(e) => { form.value.productName = e.target?.value ?? e }} placeholder={"请输入商品名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>数量</label>
<Input value={form.value?.quantity ?? ''} onChange={(e) => { form.value.quantity = e.target?.value ?? e }} type={"number"} placeholder={"请输入数量"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>单位</label>
<Input value={form.value?.unit ?? ''} onChange={(e) => { form.value.unit = e.target?.value ?? e }} placeholder={"请输入单位"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>用途</label>
<Input value={form.value?.purpose ?? ''} onChange={(e) => { form.value.purpose = e.target?.value ?? e }} placeholder={"请输入用途"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>备注</label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"} value={form.value?.remark ?? ''} onChange={(e) => { form.value.remark = e.target.value }} placeholder={"请输入备注"} rows={"3"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={closeDialog}>取消</Button>
<Button variant={"default"} onClick={submitForm}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
