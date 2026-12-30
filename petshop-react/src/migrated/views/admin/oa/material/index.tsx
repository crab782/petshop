// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/material/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDropdown, ElDropdownItem, ElDropdownMenu, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElRow, ElScrollbar, ElSelect, ElTable, ElTableColumn, ElTag, ElTree } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, Trash2, Download, Star, MoreHorizontal } from '@/migration/compat/icons'
import {
  getMaterialList,
  getCategoryTree,
  type Material,
  type MaterialCategory,
  type MaterialQuery
} from '@/api/admin/oa/material'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Delete, View, More } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const categoryTree = ref<MaterialCategory[]>([])
const selectedCategoryId = ref<number | null>(null)
const expandedKeys = ref<number[]>([])

const searchForm = ref<MaterialQuery>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: '',
  permission: '',
  status: 'active'
})

const tableData = ref<Material[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const materialTypes = [
  { label: '全部', value: '' },
  { label: '文档', value: 'document' },
  { label: '图片', value: 'image' },
  { label: '视频', value: 'video' },
  { label: '音频', value: 'audio' },
  { label: '压缩包', value: 'archive' },
  { label: '其他', value: 'other' }
]

const permissionTypes = [
  { label: '全部', value: '' },
  { label: '公开', value: 'public' },
  { label: '内部', value: 'internal' },
  { label: '私有', value: 'private' },
  { label: '部门', value: 'department' }
]

const statusOptions = [
  { label: '全部', value: '' },
  { label: '启用', value: 'active' },
  { label: '已归档', value: 'archived' },
  { label: '已禁用', value: 'disabled' }
]

const typeTagType = (type: string) => {
  const map: Record<string, string> = {
    document: 'primary',
    image: 'success',
    video: 'warning',
    audio: 'danger',
    archive: 'info',
    other: 'gray'
  }
  return map[type] || 'info'
}

const permissionTagType = (permission: string) => {
  const map: Record<string, string> = {
    public: 'success',
    internal: 'warning',
    private: 'danger',
    department: 'info'
  }
  return map[permission] || 'info'
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const loadCategoryTree = async () => {
  try {
    const res = await getCategoryTree()
    categoryTree.value = res.data?.list || []
    expandedKeys.value = categoryTree.value.map(c => c.id)
  } catch (error) {
    console.error('加载分类树失败:', error)
  }
}

const loadTableData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm.value,
      categoryId: selectedCategoryId.value || undefined,
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    const res = await getMaterialList(params)
    tableData.value = res.data?.data || []
    pagination.value.total = res.data?.total || 0
  } catch (error) {
    console.error('加载素材列表失败:', error)
    ElMessage.error('加载素材列表失败')
  } finally {
    loading.value = false
  }
}

const handleCategorySelect = (data: MaterialCategory) => {
  selectedCategoryId.value = data.id
  pagination.value.current = 1
  loadTableData()
}

const handleCategoryClear = () => {
  selectedCategoryId.value = null
  pagination.value.current = 1
  loadTableData()
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: '',
    permission: '',
    status: 'active'
  }
  selectedCategoryId.value = null
  pagination.value.current = 1
  loadTableData()
}

const handleAdd = () => {
  router.push('/admin/oa/material/upload')
}

const handleView = (row: Material) => {
  router.push(`/admin/oa/material/detail/${row.id}`)
}

const handleEdit = (row: Material) => {
  router.push(`/admin/oa/material/edit/${row.id}`)
}

const handleDownload = async (row: Material) => {
  try {
    const res = await fetch(row.fileUrl, { mode: 'cors' })
    const blob = await res.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = row.fileName
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    ElMessage.success('下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败')
  }
}

const handleFavorite = async (row: Material) => {
  ElMessage.success(row.favoriteCount > 0 ? '已收藏' : '收藏成功')
}

const handleDelete = async (row: Material) => {
  try {
    await ElMessageBox.confirm('确定要删除该素材吗？', '提示', {
      type: 'warning'
    })
    ElMessage.success('删除成功')
    loadTableData()
  } catch {
    // 用户取消
  }
}

const handleBatchDelete = async () => {
  ElMessage.info('批量删除功能开发中')
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTableData()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTableData()
}

onMounted(() => {
  loadCategoryTree()
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-h58ouv material-container"}><ElRow gutter={20}><ElCol span={5}><ElCard className={"category-card"} vSlotHeader={() => (<><div className={"card-header"}><span >素材分类</span>
<ElButton type={"primary"} link={true} onClick={handleCategoryClear}> 清除 </ElButton></div></>)}><ElScrollbar height={"calc(100vh - 220px)"}><ElTree data={categoryTree.value} props={{
                children: 'children',
                label: 'name'
              }} expandOnClickNode={false} defaultExpandedKeys={expandedKeys.value} node-key={"id"} onNodeClick={handleCategorySelect} vSlotDefault={({ node, data }) => (<><span className={"tree-node"}><span className={"node-icon"}>{data.children && data.children.length ? (<ElIcon ><ElCompat __tag="Folder"></ElCompat></ElIcon>) : (<ElIcon ><ElCompat __tag="FolderOpened"></ElCompat></ElIcon>)}
null</span>
<span className={"node-label"}>{node.label}</span>
<span className={"node-count"}>(
{data.materialCount || 0}
)</span></span></>)} /></ElScrollbar></ElCard></ElCol>
<ElCol span={19}><ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"90px"}><ElFormItem label={"关键词"}><ElInput modelValue={searchForm.value?.keyword} onUpdate={(v) => { searchForm.value.keyword = v }} placeholder={"请输入素材名称"} clearable={true} style={["width: 180px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"素材类型"}><ElSelect modelValue={searchForm.value?.type} onUpdate={(v) => { searchForm.value.type = v }} placeholder={"请选择类型"} clearable={true} style={["width: 120px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(materialTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"访问权限"}><ElSelect modelValue={searchForm.value?.permission} onUpdate={(v) => { searchForm.value.permission = v }} placeholder={"请选择权限"} clearable={true} style={["width: 120px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(permissionTypes)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.value?.status} onUpdate={(v) => { searchForm.value.status = v }} placeholder={"请选择状态"} clearable={true} style={["width: 120px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(statusOptions)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Search} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><span >素材列表</span>
<div ><ElButton type={"danger"} icon={Delete} disabled={false} onClick={handleBatchDelete}> 批量删除 </ElButton>
<ElButton type={"primary"} icon={Plus} onClick={handleAdd}>上传素材</ElButton></div></div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true} onSelectionChange={(e) => { (val: Material[]) => {} }}><ElTableColumn type={"selection"} width={"50"} />
<ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn label={"素材信息"} min-width={"280"} vSlotDefault={({ row }) => (<><div className={"material-info"}><div className={"material-icon"}>{row.type === 'image' ? (<ElIcon size={32}><ElCompat __tag="Picture"></ElCompat></ElIcon>) : ((row.type === 'video' ? (<ElIcon size={32}><ElCompat __tag="VideoCamera"></ElCompat></ElIcon>) : ((row.type === 'audio' ? (<ElIcon size={32}><ElCompat __tag="Headset"></ElCompat></ElIcon>) : ((row.type === 'document' ? (<ElIcon size={32}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={32}><ElCompat __tag="Folder"></ElCompat></ElIcon>)))))))}
{row.type === 'video' ? (<ElIcon size={32}><ElCompat __tag="VideoCamera"></ElCompat></ElIcon>) : ((row.type === 'audio' ? (<ElIcon size={32}><ElCompat __tag="Headset"></ElCompat></ElIcon>) : ((row.type === 'document' ? (<ElIcon size={32}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={32}><ElCompat __tag="Folder"></ElCompat></ElIcon>)))))}
{row.type === 'audio' ? (<ElIcon size={32}><ElCompat __tag="Headset"></ElCompat></ElIcon>) : ((row.type === 'document' ? (<ElIcon size={32}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={32}><ElCompat __tag="Folder"></ElCompat></ElIcon>)))}
{row.type === 'document' ? (<ElIcon size={32}><ElCompat __tag="Document"></ElCompat></ElIcon>) : (<ElIcon size={32}><ElCompat __tag="Folder"></ElCompat></ElIcon>)}
null</div>
<div className={"material-detail"}><div className={"material-title"}>{row.title}</div>
<div className={"material-meta"}><span >{row.fileName}</span>
<span className={"divider"}>|</span>
<span >{formatFileSize(row.fileSize)}</span></div></div></div></>)} />
<ElTableColumn prop={"categoryName"} label={"分类"} width={"120"} />
<ElTableColumn prop={"typeName"} label={"类型"} width={"80"} vSlotDefault={({ row }) => (<><ElTag type={typeTagType(row.type)} size={"small"}>{row.typeName}</ElTag></>)} />
<ElTableColumn prop={"permissionName"} label={"权限"} width={"80"} vSlotDefault={({ row }) => (<><ElTag type={permissionTagType(row.permission)} size={"small"}>{row.permissionName}</ElTag></>)} />
<ElTableColumn prop={"downloadCount"} label={"下载"} width={"70"} align={"center"} />
<ElTableColumn prop={"viewCount"} label={"预览"} width={"70"} align={"center"} />
<ElTableColumn prop={"uploaderName"} label={"上传人"} width={"100"} />
<ElTableColumn prop={"updatedAt"} label={"更新时间"} width={"160"} vSlotDefault={({ row }) => (<>{row.updatedAt?.replace('T', ' ').substring(0, 16)}</>)} />
<ElTableColumn label={"操作"} width={"180"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={View} size={"small"} text={true} onClick={(e) => { handleView(row) }}> 查看 </ElButton>
<ElButton type={"primary"} icon={Download} size={"small"} text={true} onClick={(e) => { handleDownload(row) }}> 下载 </ElButton>
<ElButton type={row.favoriteCount > 0 ? 'warning' : 'default'} icon={Star} size={"small"} text={true} onClick={(e) => { handleFavorite(row) }}>{row.favoriteCount > 0 ? '已收藏' : '收藏'}</ElButton>
<ElDropdown trigger={"click"} vSlotDropdown={() => (<><ElDropdownMenu ><ElDropdownItem onClick={(e) => { handleEdit(row) }}><ElIcon ><Edit  /></ElIcon>
 编辑 </ElDropdownItem>
<ElDropdownItem divided={true} onClick={(e) => { handleDelete(row) }}><ElIcon ><ElCompat __tag="Delete"></ElCompat></ElIcon>
 删除 </ElDropdownItem></ElDropdownMenu></>)}><ElButton icon={More} size={"small"} text={true} /></ElDropdown></>)} /></ElTable>
<div className={"pagination-wrapper"}><ElPagination currentPage={pagination.value?.current} onUpdateCurrentPage={(v) => { pagination.value.current = v }} pageSize={pagination.value?.pageSize} onUpdatePageSize={(v) => { pagination.value.pageSize = v }} pageSizes={[10, 20, 50, 100]} total={pagination.value?.total} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={handleSizeChange} /></div></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
