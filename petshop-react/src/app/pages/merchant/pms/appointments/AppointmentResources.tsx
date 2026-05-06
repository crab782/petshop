import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface Resource {
  id: number
  name: string
  type: string
  status: string
  capacity: number
  current: number
}

export default function AppointmentResources() {
  const [resources] = useState<Resource[]>([
    { id: 1, name: '美容室 1 号', type: 'room', status: 'available', capacity: 1, current: 0 },
    { id: 2, name: '美容室 2 号', type: 'room', status: 'occupied', capacity: 1, current: 1 },
    { id: 3, name: '洗澡间 A', type: 'facility', status: 'available', capacity: 2, current: 0 },
    { id: 4, name: '医疗设备 1', type: 'equipment', status: 'maintenance', capacity: 1, current: 0 }
  ])

  const getStatusBadge = (status: string) => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      available: 'default',
      occupied: 'secondary',
      maintenance: 'destructive'
    }
    return <Badge variant={map[status]}>{status === 'available' ? '空闲' : status === 'occupied' ? '使用中' : '维护中'}</Badge>
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader><CardTitle>预约资源管理</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map(resource => (
              <Card key={resource.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold">{resource.name}</h3>
                      <p className="text-sm text-gray-500">{resource.type}</p>
                    </div>
                    {getStatusBadge(resource.status)}
                  </div>
                  <div className="mb-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span>使用率</span>
                      <span>{resource.current}/{resource.capacity}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${(resource.current / resource.capacity) * 100}%` }} />
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => toast.info('资源调度功能开发中...')}>调度</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
