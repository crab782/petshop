import * as React from 'react'
import { cn } from '@/lib/utils'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/Table'

export interface TrackingEventRow {
  eventName?: string
  eventCategory?: string
  userId?: number
  sessionId?: string
  deviceType?: string
  pageUrl?: string
  timestamp?: string
}

export interface EventTableProps {
  events: TrackingEventRow[]
  loading: boolean
  className?: string
}

const formatDate = (date?: string): string => date ? new Date(date).toLocaleString('zh-CN') : ''

/** 对应 Vue analytics/EventTable.vue：el-table → 项目 shadcn Table，保留列宽与省略策略 */
export function EventTable({ events, loading, className }: EventTableProps) {
  return (
    <div className={cn('relative w-full', className)}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[180px]">事件名称</TableHead>
            <TableHead className="w-[120px]">事件类别</TableHead>
            <TableHead className="w-[100px]">用户ID</TableHead>
            <TableHead className="w-[180px]">会话ID</TableHead>
            <TableHead className="w-[100px]">设备类型</TableHead>
            <TableHead>页面URL</TableHead>
            <TableHead className="w-[180px]">时间</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">加载中...</TableCell></TableRow>
          ) : events.length === 0 ? (
            <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">暂无数据</TableCell></TableRow>
          ) : (
            events.map((event, index) => (
              <TableRow key={index}>
                <TableCell>{event.eventName}</TableCell>
                <TableCell>{event.eventCategory}</TableCell>
                <TableCell>{event.userId}</TableCell>
                <TableCell className="max-w-[180px] truncate" title={event.sessionId}>{event.sessionId}</TableCell>
                <TableCell>{event.deviceType}</TableCell>
                <TableCell className="max-w-[260px] truncate" title={event.pageUrl}>{event.pageUrl}</TableCell>
                <TableCell>{formatDate(event.timestamp)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
