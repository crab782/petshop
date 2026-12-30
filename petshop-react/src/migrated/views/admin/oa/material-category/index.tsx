// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/material-category/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElInput, ElTable, ElTableColumn } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { Search, Plus, Edit, Trash2 } from '@/migration/compat/icons'
import './index.migrated.css'
import { Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface MaterialCategory {
  id: number
  name: string
  code: string
  parentId: number | null
  level: number
  sortOrder: number
  description: string
}

const loading = ref(false)
const searchForm = ref({
  name: ''
})

const tableData = ref<MaterialCategory[]>([])

const loadTableData = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = [
      {
        id: 1,
        name: '公司制度',
        code: 'POLICY',
        parentId: null,
        level: 1,
        sortOrder: 1,
        description: '公司各项规章制度'
      },
      {
        id: 2,
        name: '培训资料',
        code: 'TRAINING',
        parentId: null,
        level: 1,
        sortOrder: 2,
        description: '各类培训学习资料'
      },
      {
        id: 3,
        name: '项目文档',
        code: 'PROJECT',
        parentId: null,
        level: 1,
        sortOrder: 3,
        description: '项目相关文档'
      },
      {
        id: 4,
        name: '合同模板',
        code: 'CONTRACT',
        parentId: null,
        level: 1,
        sortOrder: 4,
        description: '各类合同模板'
      },
      {
        id: 5,
        name: '财务报表',
        code: 'FINANCE',
        parentId: null,
        level: 1,
        sortOrder: 5,
        description: '财务报表和相关资料'
      }
    ]
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  loadTableData()
}

const handleReset = () => {
  searchForm.value = {
    name: ''
  }
  loadTableData()
}

const handleAdd = () => {
  console.log('添加分类')
}

const handleEdit = (row: MaterialCategory) => {
  console.log('编辑:', row)
}

const handleDelete = (row: MaterialCategory) => {
  console.log('删除:', row)
}

onMounted(() => {
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-axi4ay material-category-container"}><ElCard className={"search-card"}><ElForm model={searchForm.value} inline={true} label-width={"80px"}><ElFormItem label={"分类名称"}><ElInput modelValue={searchForm.value?.name} onUpdate={(v) => { searchForm.value.name = v }} placeholder={"请输入分类名称"} clearable={true} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>查询</ElButton>
<ElButton icon={Search} onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"} vSlotHeader={() => (<><div className={"card-header"}><span >资料分类列表</span>
<ElButton type={"primary"} icon={Plus} onClick={handleAdd}>添加分类</ElButton></div></>)}><ElTable loading={loading.value} data={tableData.value} border={true} stripe={true} row-key={"id"}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"分类名称"} min-width={"150"} />
<ElTableColumn prop={"code"} label={"分类代码"} width={"120"} />
<ElTableColumn prop={"level"} label={"层级"} width={"80"} />
<ElTableColumn prop={"sortOrder"} label={"排序"} width={"80"} />
<ElTableColumn prop={"description"} label={"描述"} min-width={"200"} show-overflow-tooltip={true} />
<ElTableColumn label={"操作"} width={"180"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} icon={Edit} size={"small"} text={true} onClick={(e) => { handleEdit(row) }}>编辑</ElButton>
<ElButton type={"danger"} icon={Delete} size={"small"} text={true} onClick={(e) => { handleDelete(row) }}>删除</ElButton></>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
