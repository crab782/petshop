import { useLocation, useParams } from 'react-router-dom'
import type { VueRouteMeta } from '../router/types'

interface LegacyViewProps {
  view?: string
  name?: string
  meta?: VueRouteMeta
}

/** 尚未迁移的 Vue 页面占位组件：保留路由与导航可用性，便于逐页替换 */
export function LegacyView({ view, name, meta }: LegacyViewProps) {
  const location = useLocation()
  const params = useParams()

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">{meta?.title || name || '页面待迁移'}</h1>
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 space-y-2">
        <p>该页面已从 Vue Router 迁移路由定义，视图组件尚未转换为 React。</p>
        <p>当前路径：{location.pathname}</p>
        {name && <p>路由名称：{name}</p>}
        {view && <p>Vue 视图：{view}</p>}
        {Object.keys(params).length > 0 && <p>路由参数：{JSON.stringify(params)}</p>}
      </div>
    </div>
  )
}

export default LegacyView
