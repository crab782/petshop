import React, { useState } from 'react'
import { Plus, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

interface Task {
  id: number
  title: string
  assignee: string
  priority: string
  status: string
}

export default function TaskKanban() {
  const [columns] = useState({
    todo: { title: '待办', tasks: [{ id: 1, title: '完成需求文档', assignee: '张三', priority: 'high', status: 'todo' }] },
    in_progress: { title: '进行中', tasks: [{ id: 2, title: '开发登录功能', assignee: '李四', priority: 'medium', status: 'in_progress' }] },
    review: { title: '审核中', tasks: [] },
    done: { title: '已完成', tasks: [{ id: 3, title: '设计数据库', assignee: '王五', priority: 'low', status: 'done' }] }
  })

  const getPriorityBadge = (priority: string) => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      high: 'destructive',
      medium: 'default',
      low: 'outline'
    }
    return <Badge variant={map[priority] || 'outline'}>{priority === 'high' ? '高' : priority === 'medium' ? '中' : '低'}</Badge>
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">任务看板</h2>
        <Button><Plus className="w-4 h-4 mr-2" />添加任务</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Object.entries(columns).map(([key, column]) => (
          <div key={key} className="bg-gray-100 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">{column.title}</h3>
              <Badge variant="outline">{column.tasks.length}</Badge>
            </div>
            <div className="space-y-3">
              {column.tasks.map(task => (
                <Card key={task.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-3">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-sm">{task.title}</h4>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0"><MoreHorizontal className="w-4 h-4" /></Button>
                    </div>
                    <div className="flex justify-between items-center">
                      {getPriorityBadge(task.priority)}
                      <span className="text-xs text-gray-500">{task.assignee}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
