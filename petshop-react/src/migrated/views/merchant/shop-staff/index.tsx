// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-staff/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElTable, ElTableColumn } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const staffList = ref([])

    return { __jsx: () => (
<div className={"vs-fcqp4z shop-staff-container"}><h2 >店铺员工管理</h2>
<ElTable data={staffList.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"姓名"} />
<ElTableColumn prop={"role"} label={"角色"} />
<ElTableColumn prop={"status"} label={"状态"} />
<ElTableColumn label={"操作"} vSlotDefault={() => (<><ElButton size={"small"}>编辑</ElButton>
<ElButton size={"small"} type={"danger"}>删除</ElButton></>)} /></ElTable></div>
    ) }
  })
  return __vm.__jsx()
}
