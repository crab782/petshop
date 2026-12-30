import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function ApprovalCreate() {
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    title: '',
    approvalType: 'leave',
    content: '',
    amount: 0,
    attachment: null as File | null
  })

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      toast.success('提交成功')
    } catch (error: any) {
      toast.error(error.message || '提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader><CardTitle>创建审批</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="mb-1 block">审批标题</Label>
              <Input value={form.title} onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))} placeholder="请输入审批标题" />
            </div>

            <div>
              <Label className="mb-1 block">审批类型</Label>
              <select
                value={form.approvalType}
                onChange={(e) => setForm(prev => ({ ...prev, approvalType: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="leave">请假审批</option>
                <option value="expense">费用报销</option>
                <option value="purchase">采购申请</option>
                <option value="overtime">加班申请</option>
                <option value="other">其他</option>
              </select>
            </div>

            <div>
              <Label className="mb-1 block">审批内容</Label>
              <textarea
                value={form.content}
                onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
                rows={6}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入审批内容"
              />
            </div>

            {form.approvalType === 'expense' && (
              <div>
                <Label className="mb-1 block">报销金额</Label>
                <Input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                  placeholder="请输入金额"
                />
              </div>
            )}

            <div>
              <Label className="mb-1 block">附件</Label>
              <input
                type="file"
                onChange={(e) => setForm(prev => ({ ...prev, attachment: e.target.files?.[0] || null }))}
                className="w-full"
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={submitting}>{submitting ? '提交中...' : '提交'}</Button>
              <Button type="button" variant="outline" onClick={() => window.history.back()}>取消</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
