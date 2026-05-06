import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

const TreatmentEdit = () => {
  const navigate = useNavigate()

  const handleSubmit = () => {
    toast.success('创建成功')
    navigate('/merchant/his/treatment')
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">新建诊疗</h2>
        <Button variant="outline" onClick={() => navigate.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>
      <Card>
        <CardContent className="p-6">
          <p className="text-gray-500">诊疗编辑页面 - 功能开发中...</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default TreatmentEdit
