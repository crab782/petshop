import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Users, Store, Package, Megaphone, Layers, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

const entries = [
  {
    path: '/admin/bi/analysis/users',
    title: '用户分析',
    desc: '用户活跃、留存与转化漏斗分析',
    icon: Users,
  },
  {
    path: '/admin/bi/analysis/shops',
    title: '商家分析',
    desc: '商家活跃度、排行、质量与健康评分',
    icon: Store,
  },
  {
    path: '/admin/bi/analysis/products',
    title: '商品分析',
    desc: '热销、滞销、ABC 分类与库存周转',
    icon: Package,
  },
  {
    path: '/admin/bi/analysis/marketing',
    title: '营销分析',
    desc: '活动参与、转化、ROI 与渠道效果',
    icon: Megaphone,
  },
  {
    path: '/admin/bi/analysis/multi-dimension',
    title: '多维分析',
    desc: '按时间、地域、分类、用户等维度分析',
    icon: Layers,
  },
]

export default function AnalysisCenterPage() {
  const location = useLocation()
  const navigate = useNavigate()

  if (location.pathname !== '/admin/bi/analysis') {
    return <Outlet />
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {entries.map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.path} className="transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Icon className="h-5 w-5" />
                  {item.title}
                </CardTitle>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{item.desc}</p>
                <Button size="sm" onClick={() => navigate(item.path)}>
                  进入分析
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
