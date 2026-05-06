import React, { useState } from 'react'
import { Search, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

interface Exception {
  id: number
  appointmentId: string
  customerName: string
  exceptionType: string
  description: string
  occurrenceTime: string
  status: string
}

export default function AppointmentExceptions() {
  const [exceptions] = useState<Exception[]>([
    { id: 1, appointmentId: 'APT001', customerName: '张先生', exceptionType: 'no_show', description: '客户未到场', occurrenceTime: '2024-01-15 10:00', status: 'pending' },
    { id: 2, appointmentId: 'APT002', customerName: '李女士', exceptionType: 'late', description: '客户迟到 30 分钟', occurrenceTime: '2024-01-15 11:00', status: 'resolved' }
  ])

  const getTypeBadge = (type: string) => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      no_show: 'destructive',
      late: 'secondary',
      cancel: 'outline',
      reschedule: 'default'
    }
    return <Badge variant={map[type]}>{type === 'no_show' ? '未到场' : type === 'late' ? '迟到' : type === 'cancel' ? '取消' : '改约'}</Badge>
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-6 h-6" />
            <CardTitle>预约异常</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <Label className="mb-1 block text-sm">搜索</Label>
              <Input placeholder="搜索客户或预约 ID" />
            </div>
            <Button className="self-end"><Search className="w-4 h-4 mr-2" />搜索</Button>
          </div>

          <div className="space-y-4">
            {exceptions.map(exception => (
              <Card key={exception.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold">{exception.appointmentId}</span>
                        {getTypeBadge(exception.exceptionType)}
                      </div>
                      <p className="text-sm text-gray-600 mb-1">客户：{exception.customerName}</p>
                      <p className="text-sm text-gray-600 mb-1">描述：{exception.description}</p>
                      <p className="text-xs text-gray-400">时间：{exception.occurrenceTime}</p>
                    </div>
                    <Badge variant={exception.status === 'pending' ? 'secondary' : 'outline'}>
                      {exception.status === 'pending' ? '待处理' : '已处理'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
