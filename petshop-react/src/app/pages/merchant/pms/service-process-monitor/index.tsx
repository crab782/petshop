import React, { useState, useEffect } from 'react'
import { Activity } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ServiceProcess {
  id: number
  serviceName: string
  currentStep: number
  totalSteps: number
  progress: number
  status: string
  startTime: string
  estimatedEnd: string
}

export default function ServiceProcessMonitor() {
  const [processes, setProcesses] = useState<ServiceProcess[]>([])

  useEffect(() => {
    const mockData: ServiceProcess[] = [
      { id: 1, serviceName: '宠物美容 - 泰迪', currentStep: 2, totalSteps: 5, progress: 40, status: 'in_progress', startTime: '2024-01-15 10:00', estimatedEnd: '2024-01-15 12:00' },
      { id: 2, serviceName: '宠物洗澡 - 金毛', currentStep: 4, totalSteps: 5, progress: 80, status: 'in_progress', startTime: '2024-01-15 09:30', estimatedEnd: '2024-01-15 11:30' }
    ]
    setProcesses(mockData)
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="w-6 h-6" />
            <CardTitle>服务流程监控</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {processes.map(process => (
              <div key={process.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{process.serviceName}</h3>
                    <p className="text-sm text-gray-500">开始时间：{process.startTime}</p>
                    <p className="text-sm text-gray-500">预计结束：{process.estimatedEnd}</p>
                  </div>
                  <Badge variant={process.status === 'in_progress' ? 'default' : 'secondary'}>
                    {process.status === 'in_progress' ? '进行中' : '已完成'}
                  </Badge>
                </div>
                <div className="mb-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span>进度：{process.progress}%</span>
                    <span>步骤：{process.currentStep}/{process.totalSteps}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${process.progress}%` }} />
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  {Array.from({ length: process.totalSteps }).map((_, i) => (
                    <div key={i} className={`flex-1 text-center text-xs p-2 rounded ${i < process.currentStep ? 'bg-blue-100 text-blue-700' : i === process.currentStep ? 'bg-blue-50 text-blue-600 border border-blue-300' : 'bg-gray-100 text-gray-400'}`}>
                      步骤{i + 1}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
