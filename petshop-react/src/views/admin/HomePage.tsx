import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { DollarSign, ShoppingCart, Users, Package, TrendingUp, Bell, Calendar, FileText } from 'lucide-react'

const HomePage = () => {
  const statCards = [
    { title: '总营收', value: '¥1,234,567', growth: '+12.5%', icon: DollarSign, color: 'text-green-600' },
    { title: '今日订单', value: '456', growth: '+8.3%', icon: ShoppingCart, color: 'text-blue-600' },
    { title: '总用户', value: '12,345', growth: '+15.2%', icon: Users, color: 'text-purple-600' },
    { title: '商品总数', value: '890', growth: '-2.1%', icon: Package, color: 'text-orange-600' },
  ]

  const todoItems = [
    { id: 1, title: '待处理纠纷', count: 3, priority: 'high' },
    { id: 2, title: '待审核资质', count: 5, priority: 'medium' },
    { id: 3, title: '待发货订单', count: 12, priority: 'medium' },
    { id: 4, title: '待处理退款', count: 2, priority: 'high' },
  ]

  const announcements = [
    { id: 1, title: '系统维护通知', date: '2026-12-30', type: 'notice' },
    { id: 2, title: '新版本上线', date: '2026-12-28', type: 'update' },
    { id: 3, title: '节假日安排', date: '2026-12-25', type: 'notice' },
  ]

  const quickActions = [
    { label: '新增商品', icon: Package },
    { label: '订单管理', icon: ShoppingCart },
    { label: '用户管理', icon: Users },
    { label: '数据统计', icon: TrendingUp },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-600" />
                  {stat.growth}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 待办事项 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              待办事项
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todoItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={item.priority === 'high' ? 'destructive' : 'default'}
                      className="w-2 h-2 rounded-full"
                    />
                    <span className="font-medium">{item.title}</span>
                  </div>
                  <Badge variant="outline">{item.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 快捷操作 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              快捷操作
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className="h-20 flex flex-col items-center justify-center gap-2"
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{action.label}</span>
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* 系统公告 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              系统公告
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant={item.type === 'update' ? 'default' : 'outline'}>
                      {item.type === 'update' ? '更新' : '通知'}
                    </Badge>
                    <span className="font-medium">{item.title}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{item.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 最近活动 */}
        <Card>
          <CardHeader>
            <CardTitle>最近活动</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                <div className="flex-1">
                  <div className="text-sm font-medium">新用户注册</div>
                  <div className="text-xs text-muted-foreground">
                    用户 张三 刚刚注册了账号
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">2 分钟前</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2" />
                <div className="flex-1">
                  <div className="text-sm font-medium">订单完成</div>
                  <div className="text-xs text-muted-foreground">
                    订单 #12345 已完成配送
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">5 分钟前</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <div className="w-2 h-2 rounded-full bg-orange-500 mt-2" />
                <div className="flex-1">
                  <div className="text-sm font-medium">库存预警</div>
                  <div className="text-xs text-muted-foreground">
                    商品 "猫粮" 库存不足
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">10 分钟前</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default HomePage
