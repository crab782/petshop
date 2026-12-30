import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

const ExaminationEdit = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const examinationId = Number(id)
  const isEdit = Number.isFinite(examinationId) && examinationId > 0

  const [formData, setFormData] = useState({
    examinationType: '',
    examinationName: '',
    result: '',
    reportUrl: ''
  })

  const handleSubmit = () => {
    toast.success(isEdit ? '更新成功' : '创建成功')
    navigate('/merchant/his/examination')
  }

  const handleCancel = () => {
    navigate(-1)
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{isEdit ? '编辑检查' : '新建检查'}</h2>
        <Button variant="outline" onClick={handleCancel}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>
      <Card>
        <CardContent className="p-6">
          <p className="text-gray-500">检查编辑页面 - 功能开发中...</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ExaminationEdit
