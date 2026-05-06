import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default function ApprovalDetail() {
  const [approval, setApproval] = useState({
    id: 1,
    title: '请假申请',
    applicant: '张三',
    applyDate: '2024-01-15',
    type: 'leave',
    content: '因个人原因需要请假 3 天',
    status: 'pending',
    approver: '李经理',
    approveDate: '',
    remark: ''
  })

  const handleApprove = (approved: boolean) => {
    setApproval(prev => ({
      ...prev,
      status: approved ? 'approved' : 'rejected',
      approveDate: new Date().toISOString().split('T')[0],
      remark: approved ? '同意' : '拒绝'
    }))
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>审批详情</CardTitle>
            <Badge variant={approval.status === 'approved' ? 'default' : approval.status === 'rejected' ? 'destructive' : 'secondary'}>
              {approval.status === 'pending' ? '待审批' : approval.status === 'approved' ? '已通过' : '已拒绝'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-gray-500">审批标题:</span> {approval.title}</div>
              <div><span className="text-gray-500">申请人:</span> {approval.applicant}</div>
              <div><span className="text-gray-500">申请日期:</span> {approval.applyDate}</div>
              <div><span className="text-gray-500">审批类型:</span> {approval.type}</div>
              <div><span className="text-gray-500">审批内容:</span> {approval.content}</div>
              {approval.approveDate && <div><span className="text-gray-500">审批日期:</span> {approval.approveDate}</div>}
              {approval.remark && <div><span className="text-gray-500">审批意见:</span> {approval.remark}</div>}
            </div>

            {approval.status === 'pending' && (
              <div className="flex gap-4 pt-4">
                <Button onClick={() => handleApprove(true)} className="bg-green-600 hover:bg-green-700">通过</Button>
                <Button onClick={() => handleApprove(false)} variant="destructive">拒绝</Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
