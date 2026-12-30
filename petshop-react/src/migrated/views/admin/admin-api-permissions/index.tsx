// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-api-permissions/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCompat, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RotateCcw, Plus } from '@/migration/compat/icons'
import { getPermissions, type Permission } from '@/api/open-api/permission'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const tableData = ref<Permission[]>([])

const searchForm = reactive({
  name: '',
  category: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (searchForm.category) {
      params.category = searchForm.category
    }
    const data = await getPermissions(params)
    tableData.value = data || []
  } catch (error) {
    ElMessage.error('获取权限列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.category = ''
  fetchData()
}

const handleCreate = () => {
  router.push('/admin/api-permissions/edit?action=create')
}

const handleEdit = (row: Permission) => {
  router.push(`/admin/api-permissions/edit?action=edit&id=${row.id}`)
}

const handleDelete = async (row: Permission) => {
  try {
    await ElMessageBox.confirm('确定要删除该权限吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    fetchData()
  } catch {
  }
}

const getMethodType = (method: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    GET: 'success',
    POST: 'primary',
    PUT: 'warning',
    DELETE: 'danger',
    PATCH: 'info'
  }
  return types[method] || 'info'
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-h80lp6 app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >权限配置</span>
<ElButton type={"primary"} onClick={handleCreate}><ElIcon ><Plus  /></ElIcon>
 新建权限 </ElButton></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"权限名称"}><ElInput modelValue={searchForm.name} onUpdate={(v) => { searchForm.name = v }} placeholder={"请输入权限名称"} clearable={true} /></ElFormItem>
<ElFormItem label={"分类"}><ElSelect modelValue={searchForm.category} onUpdate={(v) => { searchForm.category = v }} placeholder={"请选择分类"} clearable={true}><ElOption label={"用户管理"} value={"user"} />
<ElOption label={"订单管理"} value={"order"} />
<ElOption label={"商品管理"} value={"product"} />
<ElOption label={"服务管理"} value={"service"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 搜索 </ElButton>
<ElButton onClick={handleReset}><ElIcon ><ElCompat __tag="RefreshLeft"></ElCompat></ElIcon>
 重置 </ElButton></ElFormItem></ElForm>
<ElTable data={tableData.value} loading={loading.value} row-key={"id"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"权限名称"} min-width={"180"} />
<ElTableColumn prop={"code"} label={"权限代码"} min-width={"200"} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"250"} show-overflow-tooltip={true} />
<ElTableColumn prop={"path"} label={"API 路径"} min-width={"200"} />
<ElTableColumn prop={"method"} label={"请求方法"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getMethodType(row.method)}>{row.method}</ElTag></>)} />
<ElTableColumn prop={"category"} label={"分类"} width={"120"} />
<ElTableColumn label={"操作"} width={"180"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
