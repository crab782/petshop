/* eslint-disable react-refresh/only-export-components */
/* eslint-disable @typescript-eslint/no-unused-vars */
import * as React from 'react'
import * as lucide from 'lucide-react'
import { BaseChart } from '@/components/charts/BaseChart'

/**
 * Vue 专属第三方包的 React 兼容替身：
 * @element-plus/icons-vue / radix-vue / vue-echarts / @fullcalendar/*
 */
export const ElementPlusIcons = new Proxy({} as Record<string, React.ComponentType<any>>, {
  get(_target, name: string) {
    if (typeof name !== 'string') return undefined
    const key = name.replace(/^ElIcon/, '').replace(/([a-z0-9])([A-Z])/g, '$1$2')
    const candidates = [key, key + 'Icon', name, name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()]
    for (const candidate of candidates) {
      const icon = (lucide as any)[candidate] || (lucide as any)[candidate.charAt(0).toUpperCase() + candidate.slice(1)]
      if (icon) return icon
    }
    return (lucide as any).Circle || ((props: any) => <span {...props} />)
  },
})

export const RadixVueCompat = new Proxy({} as Record<string, React.ComponentType<any>>, {
  get(_target, name: string) {
    if (typeof name !== 'string' || name === '__esModule') return undefined
    const Comp: React.FC<any> = ({ children, ...props }) => React.createElement('div', { 'data-radix-vue': name, ...props }, children)
    Comp.displayName = `RadixVue_${name}`
    return Comp
  },
})

export const VueEcharts = BaseChart

const FullCalendarCompat: React.FC<any> = ({ events = [], ...props }) => (
  <div className="fullcalendar-compat rounded border p-4 text-sm" data-fullcalendar="true">
    <div className="mb-2 font-medium">日程日历（{events.length} 项）</div>
    <ul className="space-y-1">
      {events.map((event: any, index: number) => (
        <li key={event?.id ?? index} className="rounded bg-muted px-2 py-1">
          {event?.title || '日程'}
        </li>
      ))}
    </ul>
  </div>
)

export const FullCalendar = FullCalendarCompat
export const DayGridPlugin = {}
export const TimeGridPlugin = {}
export const InteractionPlugin = {}
export const zhCnLocale = {}
