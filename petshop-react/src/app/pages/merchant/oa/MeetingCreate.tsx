import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function MeetingCreate() {
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    title: '',
    meetingType: 'team',
    startTime: '',
    endTime: '',
    location: '',
    participants: '',
    agenda: ''
  })

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      toast.success('创建成功')
    } catch (error: any) {
      toast.error(error.message || '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader><CardTitle>创建会议</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="mb-1 block">会议标题</Label>
              <Input value={form.title} onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))} placeholder="请输入会议标题" />
            </div>

            <div>
              <Label className="mb-1 block">会议类型</Label>
              <select
                value={form.meetingType}
                onChange={(e) => setForm(prev => ({ ...prev, meetingType: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="team">团队会议</option>
                <option value="project">项目会议</option>
                <option value="training">培训会议</option>
                <option value="review">评审会议</option>
                <option value="other">其他</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1 block">开始时间</Label>
                <Input type="datetime-local" value={form.startTime} onChange={(e) => setForm(prev => ({ ...prev, startTime: e.target.value }))} />
              </div>
              <div>
                <Label className="mb-1 block">结束时间</Label>
                <Input type="datetime-local" value={form.endTime} onChange={(e) => setForm(prev => ({ ...prev, endTime: e.target.value }))} />
              </div>
            </div>

            <div>
              <Label className="mb-1 block">会议地点</Label>
              <Input value={form.location} onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))} placeholder="请输入会议地点" />
            </div>

            <div>
              <Label className="mb-1 block">参会人员</Label>
              <Input value={form.participants} onChange={(e) => setForm(prev => ({ ...prev, participants: e.target.value }))} placeholder="请输入参会人员，用逗号分隔" />
            </div>

            <div>
              <Label className="mb-1 block">会议议程</Label>
              <textarea
                value={form.agenda}
                onChange={(e) => setForm(prev => ({ ...prev, agenda: e.target.value }))}
                rows={6}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入会议议程"
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={submitting}>{submitting ? '创建中...' : '创建'}</Button>
              <Button type="button" variant="outline" onClick={() => window.history.back()}>取消</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
