import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Calendar, Users, Wrench } from 'lucide-react'
import { getOperatingRoomDetail, type OperatingRoom } from '@/api/his'
import { toast } from 'sonner'

const OperatingRoomDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const roomId = Number(id)

  const [operatingRoom, setOperatingRoom] = useState<OperatingRoom | null>(null)
  const [loading, setLoading] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    available: { text: '可用', className: 'bg-green-100 text-green-800' },
    in_use: { text: '使用中', className: 'bg-yellow-100 text-yellow-800' },
    maintenance: { text: '维护中', className: 'bg-red-100 text-red-800' }
  }

  const loadOperatingRoom = useCallback(async () => {
    if (!roomId) return
    setLoading(true)
    try {
      const res = await getOperatingRoomDetail(roomId)
      setOperatingRoom((res as any).data)
    } catch (error) {
      console.error('获取手术室详情失败:', error)
      toast.error('获取手术室详情失败')
    } finally {
      setLoading(false)
    }
  }, [roomId])

  useEffect(() => {
    loadOperatingRoom()
  }, [loadOperatingRoom])

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-500">加载中...</span>
        </div>
      </div>
    )
  }

  if (!operatingRoom) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-gray-500">
          未找到手术室信息
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">手术室详情</h2>
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>

      <div className="space-y-6">
        {/* 基本信息 */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">基本信息</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">手术室编号</span>
                <span className="text-sm text-gray-900">{operatingRoom.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">手术室名称</span>
                <span className="text-sm text-gray-900">{operatingRoom.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">类型</span>
                <span className="text-sm text-gray-900">{operatingRoom.type}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">容量</span>
                <span className="text-sm text-gray-900">{operatingRoom.capacity} 台手术</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">状态</span>
                <Badge className={statusMap[operatingRoom.status]?.className}>
                  {statusMap[operatingRoom.status]?.text}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 设备信息 */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Wrench className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">设备信息</h3>
            </div>
            <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">
              {operatingRoom.equipment || '暂无设备信息'}
            </p>
          </CardContent>
        </Card>

        {/* 排班信息 */}
        {operatingRoom.schedule && operatingRoom.schedule.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">今日排班</h3>
              </div>
              <div className="space-y-3">
                {operatingRoom.schedule.map((item, index) => (
                  <div key={item.id || index} className="p-3 border rounded-lg bg-gray-50">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-900">{item.surgeryName}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          宠物：{item.petName} | 医生：{item.doctorName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {item.startTime?.substring(11, 16)} - {item.endTime?.substring(11, 16)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 操作按钮 */}
        <div className="flex justify-end gap-3">
          <Button
            onClick={() => navigate(`/merchant/his/operating-room/schedule?roomId=${roomId}`)}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            <Calendar className="h-4 w-4 mr-2" />
            查看排班
          </Button>
        </div>
      </div>
    </div>
  )
}

export default OperatingRoomDetail
