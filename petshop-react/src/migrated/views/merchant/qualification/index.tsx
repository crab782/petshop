// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/qualification/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElIcon, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { ElMessage } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getQualificationList } from '@/api/merchant/merchant-qualification'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const { Plus, Search, Refresh } = ElementPlusIcons

const router = useRouter()

const loading = ref(false)
const qualificationList = ref<any[]>([])
const queryParams = reactive({
  merchantId: 1,
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const loadQualificationList = async () => {
  loading.value = true
  try {
    const res = await getQualificationList(queryParams)
    if (res.data.code === 200) {
      qualificationList.value = res.data.data || []
      pagination.total = qualificationList.value.length
    }
  } catch (error) {
    ElMessage.error('获取资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  pagination.currentPage = 1
  loadQualificationList()
}

const handleReset = () => {
  queryParams.status = ''
  handleQuery()
}

const handleView = (row: any) => {
  router.push(`/merchant/qualification/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/qualification/upload?id=${row.id}`)
}

const handleReview = (row: any) => {
  router.push(`/merchant/qualification/review?id=${row.id}`)
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadQualificationList()
}

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadQualificationList()
}

const getQualificationTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_quarantine: '动物检疫合格证',
    veterinary_license: '兽药经营许可证',
    pet_service: '宠物服务经营许可证'
  }
  return typeMap[type] || type
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'info',
    submitted: 'warning',
    reviewing: 'warning',
    approved: 'success',
    rejected: 'danger',
    expired: 'info'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  loadQualificationList()
})

    return { __jsx: () => (
<div className={"vs-tn5j1x qualification-list-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >资质管理</span>
<div ><ElButton type={"primary"} onClick={(e) => { $router.push('/merchant/qualification/upload') }}><ElIcon ><Plus  /></ElIcon>
 上传资质 </ElButton></div></div></>)}><ElForm className={"filter-form"} inline={true} model={queryParams}><ElFormItem label={"资质状态"}><ElSelect modelValue={queryParams.status} onUpdate={(v) => { queryParams.status = v }} placeholder={"请选择"} clearable={true} onChange={handleQuery}><ElOption label={"全部"} value={true} />
<ElOption label={"待提交"} value={"pending"} />
<ElOption label={"已提交"} value={"submitted"} />
<ElOption label={"审核中"} value={"reviewing"} />
<ElOption label={"已通过"} value={"approved"} />
<ElOption label={"已拒绝"} value={"rejected"} />
<ElOption label={"已过期"} value={"expired"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleQuery}><ElIcon ><Search  /></ElIcon>
 查询 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><Refresh  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={qualificationList.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"qualificationType"} label={"资质类型"} width={"120"} vSlotDefault={({ row }) => (<>{getQualificationTypeName(row.qualificationType)}</>)} />
<ElTableColumn prop={"qualificationName"} label={"资质名称"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{row.statusDescription}</ElTag></>)} />
<ElTableColumn prop={"expiryDate"} label={"有效期至"} width={"120"} />
<ElTableColumn prop={"remainingDays"} label={"剩余天数"} width={"100"} vSlotDefault={({ row }) => (<><span className={cn("", { 'text-danger': row.remainingDays < 30 && row.remainingDays >= 0 })}>{row.remainingDays !== null ? row.remainingDays + '天' : '-'}</span></>)} />
<ElTableColumn prop={"createdTime"} label={"创建时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"200"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} link={true} onClick={(e) => { handleView(row) }}>查看</ElButton>
{row.status === 'pending' ? (<ElButton type={"primary"} link={true} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>) : null}
{row.status === 'submitted' ? (<ElButton type={"warning"} link={true} onClick={(e) => { handleReview(row) }}> 审核 </ElButton>) : null}</>)} /></ElTable>
<ElPagination className={"pagination"} currentPage={pagination.currentPage} onUpdateCurrentPage={(v) => { pagination.currentPage = v }} pageSize={pagination.pageSize} onUpdatePageSize={(v) => { pagination.pageSize = v }} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} total={pagination.total} onSizeChange={handleSizeChange} onCurrentChange={handleCurrentChange} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
