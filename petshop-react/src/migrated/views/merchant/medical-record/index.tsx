/* 由 petshop-vue 自动迁移生成：views/merchant/medical-record/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed, watch } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, Search, RotateCcw, Eye } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { getMerchantMedicalRecords, deleteMerchantMedicalRecord, type MedicalRecord } from '@/api/merchant-medical'
<<<<<<< HEAD
import { usePagination } from '@/migration/compat/composables'
import { useSearch } from '@/migration/compat/composables'
=======
import { usePagination } from '@/migration/compat/hooks'
import { useSearch } from '@/migration/compat/hooks'
>>>>>>> origin/main

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const medicalRecords = ref<MedicalRecord[]>([])
const loading = ref(false)

const { keyword, debouncedKeyword, filters, setKeyword, setFilter, clearFilters } = useSearch(300)

const dateRange = ref<{ start: string, end: string } | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const filteredRecords = computed(() => {
  let result = [...medicalRecords.value]

  if (debouncedKeyword.value) {
    const searchLower = debouncedKeyword.value.toLowerCase()
    result = result.filter(r => 
      r.petName.toLowerCase().includes(searchLower) ||
      (r as any).diagnosis?.toLowerCase?.() || "".includes(searchLower) ||
      (r.id.toString().includes(searchLower))
    )
  }

  if (dateRange.value && dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    const endDate = new Date(dateRange.value.end)
    result = result.filter(r => {
      const recordDate = new Date((r as any).visitDate)
      return recordDate >= startDate && recordDate <= endDate
    })
  }

  if (filters.value.petId && filters.value.petId !== 'all') {
    result = result.filter(r => r.petId === Number(filters.value.petId))
  }

  if (filters.value.departmentId && filters.value.departmentId !== 'all') {
    result = result.filter(r => r.departmentId === Number(filters.value.departmentId))
  }

  if (filters.value.status && filters.value.status !== 'all') {
    result = result.filter(r => r.status === filters.value.status)
  }

  return result
})

const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

watch(filteredRecords, (newVal) => {
  setTotal(newVal.length)
})

const fetchMedicalRecords = async () => {
  loading.value = true
  try {
    const res = await getMerchantMedicalRecords()
    medicalRecords.value = (res as any) || []
    setTotal(medicalRecords.value.length)
  } catch (error) {
    toast.error('获取病历列表失败')
    console.error('获取病历列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  router.push('/merchant/medical-record/edit')
}

const handleEdit = (row: MedicalRecord) => {
  router.push(`/merchant/medical-record/edit?id=${row.id}`)
}

const handleViewDetail = (row: MedicalRecord) => {
  router.push(`/merchant/medical-record/detail?id=${row.id}`)
}

const handleDelete = async (row: MedicalRecord) => {
  if (!confirm(`确定要删除病历"${row.petName} - ${(row as any).diagnosis}"吗？`)) {
    return
  }
  try {
    await deleteMerchantMedicalRecord(row.id)
    toast.success('删除成功')
    fetchMedicalRecords()
  } catch (error: any) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

const handleSearch = () => {
  setPage(1)
}

const handleReset = () => {
  setKeyword('')
  dateRange.value = null
  clearFilters()
  setPage(1)
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'completed': 'default',
    'pending': 'secondary',
    'cancelled': 'destructive'
  }
  return variantMap[status] || 'outline'
}

const getStatusText = (status: string) => {
  const statusTextMap: Record<string, string> = {
    'completed': '已完成',
    'pending': '待处理',
    'cancelled': '已取消'
  }
  return statusTextMap[status] || status
}

onMounted(() => {
  fetchMedicalRecords()
})

    return { __jsx: () => (
<div className={"vs-qpye49 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-semibold"}>病历管理</h2>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新建病历 </Button></div>
<div className={"bg-gray-50 p-4 rounded-lg mb-4"}><div className={"flex flex-wrap gap-4 items-end"}><div ><label className={"block text-sm font-medium mb-1"}>关键字</label>
<input className={"w-[200px] px-3 py-2 border rounded-md"} value={keyword.value ?? ''} onChange={(e) => { keyword.value = e.target.value }} type={"text"} placeholder={"请输入病历编号、宠物名称或诊断"} /></div>
<div ><label className={"block text-sm font-medium mb-1"}>就诊日期</label>
<div className={"flex gap-2"}><input className={"px-3 py-2 border rounded-md"} value={dateRange.value!.start ?? ''} onChange={(e) => { dateRange.value!.start = e.target.value }} type={"date"} placeholder={"开始日期"} />
<span className={"self-center"}>至</span>
<input className={"px-3 py-2 border rounded-md"} value={dateRange.value!.end ?? ''} onChange={(e) => { dateRange.value!.end = e.target.value }} type={"date"} placeholder={"结束日期"} /></div></div>
<div ><label className={"block text-sm font-medium mb-1"}>状态</label>
<select className={"w-[120px] px-3 py-2 border rounded-md"} value={filters.value?.status || 'all'} onChange={(e) => { setFilter('status', (e.target as HTMLSelectElement).value) }}><option value={"all"}>全部</option>
<option value={"pending"}>待处理</option>
<option value={"completed"}>已完成</option>
<option value={"cancelled"}>已取消</option></select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RotateCcw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></div>
<div className={"bg-white rounded-lg shadow overflow-hidden"}>{loading.value ? (<div className={"flex justify-center items-center p-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : (<table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>病历编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>宠物名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>就诊日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>科室</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>诊断结果</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>附件</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(paginatedRecords.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.petName}</td>
<td className={"px-4 py-3 text-sm"}>{formatDate((row as any).visitDate)}</td>
<td className={"px-4 py-3 text-sm"}>{row.departmentName}</td>
<td className={"px-4 py-3 text-sm max-w-[200px] truncate"} title={(row as any).diagnosis}>{(row as any).diagnosis}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.attachments && row.attachments.length > 0 ? (<span >{row.attachments.length}</span>) : (<span >-</span>)}
null</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button className={"text-red-500"} variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></td></tr>))}
{paginatedRecords.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={8}>暂无数据</td></tr>) : null}</tbody></table>)}
null</div>
<div className={"flex justify-end items-center gap-4 mt-4"}><span className={"text-sm text-gray-600"}>共 
{total.value}
 条</span>
<select className={"px-2 py-1 border rounded-md"} value={pageSize.value} onChange={(e) => { handleSizeChange(Number((e.target as HTMLSelectElement).value)) }}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={page.value === 1} onClick={(e) => { handlePageChange(page.value - 1) }}> 上一页 </Button>
<span className={"px-3 py-1 text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value * pageSize.value >= total.value} onClick={(e) => { handlePageChange(page.value + 1) }}> 下一页 </Button></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
