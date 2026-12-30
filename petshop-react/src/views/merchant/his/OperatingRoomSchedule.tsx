import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Calendar, Plus, Edit, Trash2, RefreshCw } from 'lucide-react'
import { getOperatingRoomList, getOperatingRoomSchedule, createOperatingRoomSchedule, type OperatingRoom } from '@/api/his'
import { toast } from 'sonner'

interface ScheduleItem {
  id?: number
  roomId: number
  roomName: string
  petName: string
  surgeryName: string
  doctorName: string
  startTime: string
  endTime: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
}

const OperatingRoomSchedule = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const roomId = Number(id)

  const [operatingRooms, setOperatingRooms] = useState<OperatingRoom[]>([])
  const [selectedRoomId, setSelectedRoomId] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [schedules, setSchedules] = useState<ScheduleItem[]>([])
  const [loading, setLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<Partial<ScheduleItem>>({
    roomId: undefined,
    roomName: '',
    petName: '',
    surgeryName: '',
    doctorName: '',
    startTime: '',
    endTime: '',
    status: 'scheduled'
  })

  const statusMap: Record<string, { text: string; className: string }> = {
    scheduled: { text: '已排班', className: 'bg-blue-100 text-blue-800' },
    in_progress: { text: '进行中', className: 'bg-yellow-100 text-yellow-800' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-800' },
    cancelled: { text: '已取消', className: 'bg-red-100 text-red-800' }
  }

  const loadOperatingRooms = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getOperatingRoomList()
      const data = (res as any).data || []
      setOperatingRooms(data)
      if (data.length > 0 && !selectedRoomId) {
        setSelectedRoomId(String(data[0].id))
      }
    } catch (error) {
      console.error('获取手术室列表失败:', error)
      toast.error('获取手术室列表失败')
    } finally {
      setLoading(false)
    }
  }, [selectedRoomId])

  const loadSchedule = useCallback(async () => {
    if (!selectedRoomId || !selectedDate) return
    
    setLoading(true)
    try {
      const res = await getOperatingRoomSchedule(Number(selectedRoomId), selectedDate)
      setSchedules((res as any).data || [])
    } catch (error) {
      console.error('获取排班失败:', error)
      setSchedules([])
    } finally {
      setLoading(false)
    }
  }, [selectedRoomId, selectedDate])

  useEffect(() => {
    loadOperatingRooms()
  }, [loadOperatingRooms])

  useEffect(() => {
    loadSchedule()
  }, [loadSchedule])

  const handleCreateSchedule = () => {
    if (!selectedRoomId) {
      toast.error('请先选择手术室')
      return
    }
    setFormData({
      roomId: Number(selectedRoomId),
      roomName: operatingRooms.find(r => String(r.id) === selectedRoomId)?.name || '',
      petName: '',
      surgeryName: '',
      doctorName: '',
      startTime: `${selectedDate} 09:00`,
      endTime: `${selectedDate} 11:00`,
      status: 'scheduled'
    })
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!formData.petName || !formData.surgeryName || !formData.doctorName) {
      toast.error('请填写完整信息')
      return
    }

    setSubmitLoading(true)
    try {
      await createOperatingRoomSchedule(formData.roomId!, formData)
      toast.success('排班创建成功')
      setShowForm(false)
      loadSchedule()
    } catch (error) {
      console.error('创建排班失败:', error)
      toast.error('创建排班失败')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
  }

  const renderInput = (label: string, value: string, key: keyof ScheduleItem, placeholder?: string, type: string = 'text') => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder || `请输入${label}`}
      />
    </div>
  )

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">手术室排班</h2>
        <Button onClick={handleCreateSchedule}>
          <Plus className="h-4 w-4 mr-2" />
          新建排班
        </Button>
      </div>

      {/* 筛选条件 */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <Label>手术室</Label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="px-3 py-2 border rounded-md text-sm w-48"
              >
                {operatingRooms.map(room => (
                  <option key={room.id} value={String(room.id)}>
                    {room.name} ({room.type})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <Label>日期</Label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-48"
              />
            </div>

            <Button onClick={loadSchedule} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              刷新
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 排班列表 */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : schedules.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              暂无排班记录
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>手术室</TableHead>
                  <TableHead>宠物名称</TableHead>
                  <TableHead>手术名称</TableHead>
                  <TableHead>医生</TableHead>
                  <TableHead>开始时间</TableHead>
                  <TableHead>结束时间</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="w-[150px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((schedule) => (
                  <TableRow key={schedule.id || schedule.startTime}>
                    <TableCell>{schedule.roomName}</TableCell>
                    <TableCell>{schedule.petName}</TableCell>
                    <TableCell>{schedule.surgeryName}</TableCell>
                    <TableCell>{schedule.doctorName}</TableCell>
                    <TableCell>{schedule.startTime}</TableCell>
                    <TableCell>{schedule.endTime}</TableCell>
                    <TableCell>
                      <Badge className={statusMap[schedule.status]?.className}>
                        {statusMap[schedule.status]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Edit className="h-3 w-3 mr-1" />
                          编辑
                        </Button>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-3 w-3 mr-1" />
                          取消
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 新建排班表单 */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-4">新建手术排班</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {renderInput('宠物名称', formData.petName || '', 'petName')}
                  {renderInput('手术名称', formData.surgeryName || '', 'surgeryName')}
                  {renderInput('医生姓名', formData.doctorName || '', 'doctorName')}
                  <div className="space-y-2">
                    <Label>手术室</Label>
                    <Input
                      value={formData.roomName || ''}
                      disabled
                      className="bg-gray-100"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {renderInput('开始时间', formData.startTime || '', 'startTime', '', 'datetime-local')}
                  {renderInput('结束时间', formData.endTime || '', 'endTime', '', 'datetime-local')}
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={handleCancel}>取消</Button>
                <Button
                  onClick={handleSubmit}
                  disabled={submitLoading}
                  className="bg-blue-600 text-white"
                >
                  {submitLoading ? '提交中...' : '确认排班'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default OperatingRoomSchedule
