import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import {
  Notebook,
  Stethoscope,
  ClipboardCheck,
  Building2,
  Package,
  BedDouble,
  Calendar,
  Loader2
} from 'lucide-react'
import { getHISDashboard, type HISDashboardData } from '@/api/his'
import { toast } from 'sonner'

interface RecentMedicalRecord {
  id: number
  petName: string
  petType: string
  ownerName: string
  diagnosis: string
  createTime: string
  status: 'treatment' | 'completed' | 'discharged'
}

interface FunctionCard {
  title: string
  description: string
  icon: any
  color: string
  path: string
  count: number
  label: string
}

const HISHome = () => {
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState<HISDashboardData | null>(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [statsError, setStatsError] = useState<string | null>(null)

  const functionCards: FunctionCard[] = [
    {
      title: '病历管理',
      description: '管理宠物电子病历',
      icon: Notebook,
      color: 'blue',
      path: '/merchant/his/medical-record',
      count: dashboardData?.medicalRecordCount || 0,
      label: '总病历数'
    },
    {
      title: '诊疗管理',
      description: '诊疗记录与处方',
      icon: Stethoscope,
      color: 'green',
      path: '/merchant/his/treatment',
      count: dashboardData?.treatmentCount || 0,
      label: '总诊疗数'
    },
    {
      title: '检查检验',
      description: '检查检验报告管理',
      icon: ClipboardCheck,
      color: 'orange',
      path: '/merchant/his/examination',
      count: dashboardData?.examinationCount || 0,
      label: '总检查数'
    },
    {
      title: '手术室管理',
      description: '手术室预约与排班',
      icon: Building2,
      color: 'purple',
      path: '/merchant/his/operating-room',
      count: dashboardData?.operatingRoomCount || 0,
      label: '手术室数'
    },
    {
      title: '药品管理',
      description: '药品库存与处方',
      icon: Package,
      color: 'cyan',
      path: '/merchant/his/medicine',
      count: dashboardData?.medicineCount || 0,
      label: '药品种类'
    },
    {
      title: '住院管理',
      description: '住院登记与管理',
      icon: BedDouble,
      color: 'pink',
      path: '/merchant/his/hospitalization',
      count: dashboardData?.hospitalizationCount || 0,
      label: '在院宠物数'
    }
  ]

  const recentMedicalRecords: RecentMedicalRecord[] = [
    {
      id: 1,
      petName: '小白',
      petType: '猫',
      ownerName: '张先生',
      diagnosis: '上呼吸道感染',
      createTime: '2024-01-15 10:30',
      status: 'treatment'
    },
    {
      id: 2,
      petName: '大黄',
      petType: '狗',
      ownerName: '李女士',
      diagnosis: '皮肤过敏',
      createTime: '2024-01-15 09:15',
      status: 'completed'
    },
    {
      id: 3,
      petName: '咪咪',
      petType: '猫',
      ownerName: '王先生',
      diagnosis: '肠胃炎',
      createTime: '2024-01-14 16:20',
      status: 'treatment'
    }
  ]

  const statusMap: Record<string, { text: string; className: string }> = {
    treatment: { text: '治疗中', className: 'bg-blue-100 text-blue-800' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-800' },
    discharged: { text: '已出院', className: 'bg-gray-100 text-gray-800' }
  }

  const quickActions = [
    {
      title: '新建病历',
      icon: Notebook,
      color: 'default',
      action: () => navigate('/merchant/his/medical-record/edit')
    },
    {
      title: '新建诊疗',
      icon: Stethoscope,
      color: 'default',
      action: () => navigate('/merchant/his/treatment/edit')
    },
    {
      title: '新建检查',
      icon: ClipboardCheck,
      color: 'default',
      action: () => navigate('/merchant/his/examination/edit')
    },
    {
      title: '手术排班',
      icon: Calendar,
      color: 'default',
      action: () => navigate('/merchant/his/operating-room/schedule')
    }
  ]

  const fetchDashboard = async () => {
    setStatsLoading(true)
    setStatsError(null)
    try {
      const res = await getHISDashboard()
      setDashboardData((res as any).data)
    } catch (error) {
      console.error('获取仪表盘数据失败:', error)
      setStatsError('加载统计数据失败')
      toast.error('获取仪表盘数据失败，请稍后重试')
    } finally {
      setStatsLoading(false)
    }
  }
  const fetchDashboardRef = useRef(fetchDashboard)
  fetchDashboardRef.current = fetchDashboard

  const retryLoad = () => {
    fetchDashboardRef.current()
  }

  useEffect(() => {
    fetchDashboardRef.current()
  }, [])

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">HIS 系统首页</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statsLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                <span className="text-gray-400">加载中...</span>
              </div>
            </div>
          ))
        ) : statsError ? (
          <div className="col-span-full bg-white rounded-lg shadow-md p-6">
            <div className="text-center text-gray-500">
              <i className="fa fa-exclamation-circle text-4xl mb-2 block"></i>
              <p className="mb-2">{statsError}</p>
              <Button size="sm" onClick={retryLoad}>重试</Button>
            </div>
          </div>
        ) : (
          functionCards.map((card) => {
            const IconComponent = card.icon
            return (
              <Card
                key={card.title}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(card.path)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-${card.color}-100`}>
                      <IconComponent className={`h-8 w-8 text-${card.color}-500`} />
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-800">{card.count}</div>
                      <div className="text-sm text-gray-500">{card.label}</div>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{card.title}</h3>
                  <p className="text-sm text-gray-500">{card.description}</p>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>最近病历</CardTitle>
              <Button size="sm" onClick={() => navigate('/merchant/his/medical-record')}>
                查看全部
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">宠物名称</TableHead>
                  <TableHead className="w-[80px]">类型</TableHead>
                  <TableHead className="w-[100px]">主人</TableHead>
                  <TableHead>诊断</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[160px]">时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentMedicalRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="text-sm">{record.petName}</TableCell>
                    <TableCell className="text-sm">{record.petType}</TableCell>
                    <TableCell className="text-sm">{record.ownerName}</TableCell>
                    <TableCell className="text-sm">{record.diagnosis}</TableCell>
                    <TableCell className="text-sm">
                      <Badge className={statusMap[record.status]?.className}>
                        {statusMap[record.status]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">{record.createTime}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>快捷操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action) => {
                const IconComponent = action.icon
                return (
                  <Button
                    key={action.title}
                    variant="outline"
                    className="h-24 flex flex-col items-center justify-center gap-2"
                    onClick={action.action}
                  >
                    <IconComponent className="h-7 w-7" />
                    <span>{action.title}</span>
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default HISHome
