import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface Technician {
  id: number
  name: string
  technicianType: string
}

interface Schedule {
  id: number
  technicianId: number
  technicianName: string
  workDate: string
  startTime: string
  endTime: string
  scheduleType: string
}

const getScheduleTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    day: '白班',
    night: '晚班',
    full_day: '全天',
    rest: '休息'
  }
  return map[type] || type
}

const getScheduleColor = (type: string): string => {
  const map: Record<string, string> = {
    day: '#409EFF',
    night: '#673AB0',
    full_day: '#E6A23C',
    rest: '#909399'
  }
  return map[type] || '#409EFF'
}

export default function TechnicianSchedule() {
  const [scheduleDialogVisible, setScheduleDialogVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentScheduleId, setCurrentScheduleId] = useState<number | null>(null)

  const [technicianList, setTechnicianList] = useState<Technician[]>([])
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [workHours, setWorkHours] = useState(0)
  const [restDays, setRestDays] = useState(0)

  const [filterTechnicianId, setFilterTechnicianId] = useState<number | null>(null)

  const [scheduleForm, setScheduleForm] = useState({
    technicianId: null as number | null,
    workDate: '',
    startTime: '09:00',
    endTime: '18:00',
    scheduleType: 'day'
  })

  const fetchTechnicians = async () => {
    try {
      setTechnicianList([
        { id: 1, name: '张师傅', technicianType: 'technician' },
        { id: 2, name: '李师傅', technicianType: 'technician' },
        { id: 3, name: '王师傅', technicianType: 'technician' }
      ])
    } catch (error) {
      toast.error('获取技师列表失败')
    }
  }
  const fetchTechniciansRef = useRef(fetchTechnicians)
  fetchTechniciansRef.current = fetchTechnicians

  const fetchSchedules = async () => {
    try {
      const mockSchedules: Schedule[] = [
        { id: 1, technicianId: 1, technicianName: '张师傅', workDate: '2024-01-15', startTime: '09:00', endTime: '18:00', scheduleType: 'day' },
        { id: 2, technicianId: 2, technicianName: '李师傅', workDate: '2024-01-15', startTime: '18:00', endTime: '02:00', scheduleType: 'night' },
        { id: 3, technicianId: 3, technicianName: '王师傅', workDate: '2024-01-16', startTime: '09:00', endTime: '18:00', scheduleType: 'day' }
      ]
      setSchedules(mockSchedules)
      calculateStats(mockSchedules)
    } catch (error) {
      toast.error('获取排班列表失败')
    }
  }
  const fetchSchedulesRef = useRef(fetchSchedules)
  fetchSchedulesRef.current = fetchSchedules

  const calculateStats = (scheduleList: Schedule[]) => {
    const totalHours = scheduleList.reduce((sum, s) => {
      if (s.scheduleType === 'rest') return sum
      const start = s.startTime || '09:00'
      const end = s.endTime || '18:00'
      const [startHour, startMin] = start.split(':').map(Number)
      const [endHour, endMin] = end.split(':').map(Number)
      const hours = (endHour * 60 + endMin) - (startHour * 60 + startMin)
      return sum + (hours / 60)
    }, 0)

    const restDaysCount = scheduleList.filter(s => s.scheduleType === 'rest').length

    setWorkHours(Math.round(totalHours * 10) / 10)
    setRestDays(restDaysCount)
  }

  const handleAddSchedule = () => {
    setIsEdit(false)
    setCurrentScheduleId(null)
    setScheduleForm({
      technicianId: filterTechnicianId,
      workDate: '',
      startTime: '09:00',
      endTime: '18:00',
      scheduleType: 'day'
    })
    setScheduleDialogVisible(true)
  }

  const handleScheduleSubmit = async () => {
    try {
      setSubmitting(true)
      toast.success('保存成功')
      setScheduleDialogVisible(false)
      fetchSchedulesRef.current()
    } catch (error: any) {
      toast.error(error.message || '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    fetchTechniciansRef.current()
    fetchSchedulesRef.current()
  }, [])

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>排班管理</CardTitle>
            <Button onClick={handleAddSchedule}>
              <Plus className="w-4 h-4 mr-2" />
              添加排班
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4">
            <Select value={filterTechnicianId?.toString()} onValueChange={(value) => setFilterTechnicianId(value ? Number(value) : null)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="选择技师" />
              </SelectTrigger>
              <SelectContent>
                {technicianList.map(tech => (
                  <SelectItem key={tech.id} value={tech.id.toString()}>
                    {tech.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Badge variant="outline">工作时长：{workHours}小时</Badge>
            <Badge variant="secondary">休息天数：{restDays}天</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[600px] flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">日历组件区域 (可使用 FullCalendar 或类似库)</p>
          </div>
          <div className="mt-4 space-y-2">
            {schedules.map(schedule => (
              <div key={schedule.id} className="flex items-center gap-4 p-2 border rounded">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: getScheduleColor(schedule.scheduleType) }}
                />
                <span>{schedule.technicianName}</span>
                <span>{schedule.workDate}</span>
                <Badge>{getScheduleTypeLabel(schedule.scheduleType)}</Badge>
                <span>{schedule.startTime} - {schedule.endTime}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={scheduleDialogVisible} onOpenChange={setScheduleDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑排班' : '添加排班'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>技师</Label>
              <Select
                value={scheduleForm.technicianId?.toString()}
                onValueChange={(value) => setScheduleForm(prev => ({ ...prev, technicianId: Number(value) }))}
                disabled={isEdit}
              >
                <SelectTrigger><SelectValue placeholder="选择技师" /></SelectTrigger>
                <SelectContent>
                  {technicianList.map(tech => (
                    <SelectItem key={tech.id} value={tech.id.toString()}>
                      {tech.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>日期</Label>
              <Input
                type="date"
                value={scheduleForm.workDate}
                onChange={(e) => setScheduleForm(prev => ({ ...prev, workDate: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>开始时间</Label>
              <Input
                type="time"
                value={scheduleForm.startTime}
                onChange={(e) => setScheduleForm(prev => ({ ...prev, startTime: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>结束时间</Label>
              <Input
                type="time"
                value={scheduleForm.endTime}
                onChange={(e) => setScheduleForm(prev => ({ ...prev, endTime: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>排班类型</Label>
              <Select
                value={scheduleForm.scheduleType}
                onValueChange={(value) => setScheduleForm(prev => ({ ...prev, scheduleType: value }))}
              >
                <SelectTrigger><SelectValue placeholder="选择排班类型" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">白班</SelectItem>
                  <SelectItem value="night">晚班</SelectItem>
                  <SelectItem value="full_day">全天</SelectItem>
                  <SelectItem value="rest">休息</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleDialogVisible(false)}>取消</Button>
            <Button disabled={submitting} onClick={handleScheduleSubmit}>
              {submitting ? '提交中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
