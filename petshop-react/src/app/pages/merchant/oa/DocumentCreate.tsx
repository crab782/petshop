import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function DocumentCreate() {
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    title: '',
    docType: 'notice',
    content: '',
    priority: 'normal'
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
        <CardHeader><CardTitle>创建文档</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="mb-1 block">文档标题</Label>
              <Input value={form.title} onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))} placeholder="请输入文档标题" />
            </div>

            <div>
              <Label className="mb-1 block">文档类型</Label>
              <select
                value={form.docType}
                onChange={(e) => setForm(prev => ({ ...prev, docType: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="notice">公告</option>
                <option value="policy">制度</option>
                <option value="manual">手册</option>
                <option value="report">报告</option>
                <option value="other">其他</option>
              </select>
            </div>

            <div>
              <Label className="mb-1 block">优先级</Label>
              <select
                value={form.priority}
                onChange={(e) => setForm(prev => ({ ...prev, priority: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="low">低</option>
                <option value="normal">普通</option>
                <option value="high">高</option>
                <option value="urgent">紧急</option>
              </select>
            </div>

            <div>
              <Label className="mb-1 block">文档内容</Label>
              <textarea
                value={form.content}
                onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
                rows={10}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入文档内容"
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
