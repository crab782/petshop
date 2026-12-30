import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { 
  FileText, 
  Calendar, 
  CalendarDays, 
  Check, 
  FolderOpen, 
  Plus, 
  TrendingUp, 
  List,
  PieChart as PieChartIcon,
  BarChart3,
  Users
} from 'lucide-react'
import { getDashboardStats, type OAStatsOverview } from '@/api/merchant/oa/stats'
import { toast } from 'sonner'
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts'

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b']

const OAHome = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState<OAStatsOverview | null>(null)
  const [loading, setLoading] = useState(false)

  const quickActions = [
    {
      title: '创建审批',
      icon: Check,
      color: 'bg-blue-500',
      path: '/merchant/oa/approvals/create'
    },
    {
      title: '创建任务',
      icon: FileText,
      color: 'bg-green-500',
      path: '/merchant/oa/tasks/create'
    },
    {
      title: '安排会议',
      icon: CalendarDays,
      color: 'bg-amber-500',
      path: '/merchant/oa/meetings/create'
    },
    {
      title: '上传资料',
      icon: FolderOpen,
      color: 'bg-red-500',
      path: '/merchant/oa/materials/upload'
    }
  ]

  const loadStats = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getDashboardStats()
      setStats(result as unknown as OAStatsOverview)
    } catch (error) {
      console.error('加载统计数据失败:', error)
      toast.error('加载统计数据失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  // 审批统计图表数据
  const approvalChartData = stats ? [
    { name: '已通过', value: stats.approvalStats.approved },
    { name: '已拒绝', value: stats.approvalStats.rejected },
    { name: '待审批', value: stats.pendingApprovals }
  ] : []

  // 任务统计图表数据
  const taskChartData = stats ? [
    { name: '已完成', value: stats.taskStats.completed },
    { name: '待办', value: stats.pendingTasks },
    { name: '已延期', value: stats.taskStats.overdue }
  ] : []

  // 会议统计图表数据（模拟周数据）
  const meetingChartData = stats ? [
    { name: '本周', rate: stats.meetingStats.attendanceRate },
    { name: '上周', rate: Math.max(0, stats.meetingStats.attendanceRate - 5) },
    { name: '前两周', rate: Math.max(0, stats.meetingStats.attendanceRate - 10) }
  ] : []

  if (loading) {
    return (
      <div className="p-6 max-w-[1400px] mx-auto">
        <div className="text-center text-gray-500">加载中...</div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      {/* 页面标题 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">OA 办公系统</h2>
        <p className="text-sm text-muted-foreground">高效办公，从这里开始</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-[60px] h-[60px] rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
                <Check className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{stats?.pendingApprovals || 0}</div>
                <div className="text-sm text-muted-foreground">待审批</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-[60px] h-[60px] rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{stats?.pendingTasks || 0}</div>
                <div className="text-sm text-muted-foreground">待办任务</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-[60px] h-[60px] rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{stats?.expiringTasks || 0}</div>
                <div className="text-sm text-muted-foreground">即将到期</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="w-[60px] h-[60px] rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0">
                <FolderOpen className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-2xl font-bold">{stats?.totalDocuments || 0}</div>
                <div className="text-sm text-muted-foreground">文档总数</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {/* 审批统计饼图 */}
        <Card className="shadow-sm h-[320px]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <PieChartIcon className="w-5 h-5" />
              审批统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={approvalChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {approvalChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 任务统计柱状图 */}
        <Card className="shadow-sm h-[320px]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              任务统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={taskChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" name="数量" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 会议参会率折线图 */}
        <Card className="shadow-sm h-[320px]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-5 h-5" />
              会议统计
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={meetingChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis 
                  label={{ value: '参会率 (%)', angle: -90, position: 'insideLeft' }}
                  domain={[0, 100]}
                />
                <Tooltip 
                  formatter={(value) => [`${value}%`, '参会率']}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="rate" 
                  stroke="#f59e0b" 
                  name="参会率"
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 详情统计 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* 审批详情 */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              审批详情
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">审批总数</span>
                <span className="text-sm font-medium">{stats?.approvalStats.total || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">已通过</span>
                <Badge variant="outline">{stats?.approvalStats.approved || 0}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">已拒绝</span>
                <Badge variant="destructive">{stats?.approvalStats.rejected || 0}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">平均时长</span>
                <span className="text-sm">{stats?.approvalStats.avgDuration?.toFixed(1) || '0.0'} 小时</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 任务详情 */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <List className="w-5 h-5" />
              任务详情
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">任务总数</span>
                <span className="text-sm font-medium">{stats?.taskStats.total || 0}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">完成率</span>
                <Progress value={stats?.taskStats.completionRate || 0} className="w-full" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">已完成</span>
                <Badge variant="outline">{stats?.taskStats.completed || 0}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-24">已延期</span>
                <Badge variant="destructive">{stats?.taskStats.overdue || 0}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 快捷操作 */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">快捷操作</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <div
                key={action.title}
                className="flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all hover:bg-muted hover:-translate-y-0.5 hover:shadow-md"
                onClick={() => navigate(action.path)}
              >
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white flex-shrink-0 ${action.color}`}>
                  <action.icon className="w-7 h-7" />
                </div>
                <div className="flex-1 text-sm font-medium">{action.title}</div>
                <Button variant="link" size="sm" onClick={(e) => { e.stopPropagation(); navigate(action.path) }}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default OAHome
