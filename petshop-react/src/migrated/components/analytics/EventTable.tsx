// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/analytics/EventTable.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElTable, ElTableColumn } from '@/migration/compat/element'
import { defineProps } from '@/migration/compat'
const events: any = undefined
const loading: any = undefined



export const EventTable = EventTablePage
export default function EventTablePage() {
  const __vm = useCompatSetup(() => {
defineProps<{
  events: any[]
  loading: boolean
}>()

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

    return { __jsx: () => (
<ElTable className={"vs-motvzb"} data={events} loading={loading} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"eventName"} label={"事件名称"} width={"180"} />
<ElTableColumn prop={"eventCategory"} label={"事件类别"} width={"120"} />
<ElTableColumn prop={"userId"} label={"用户ID"} width={"100"} />
<ElTableColumn prop={"sessionId"} label={"会话ID"} width={"180"} show-overflow-tooltip={true} />
<ElTableColumn prop={"deviceType"} label={"设备类型"} width={"100"} />
<ElTableColumn prop={"pageUrl"} label={"页面URL"} show-overflow-tooltip={true} />
<ElTableColumn prop={"timestamp"} label={"时间"} width={"180"} vSlotDefault={({ events, loading, row }) => (<>{formatDate(row.timestamp)}</>)} /></ElTable>
    ) }
  })
  return __vm.__jsx()
}
