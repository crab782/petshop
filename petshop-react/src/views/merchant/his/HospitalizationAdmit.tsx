import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

const HospitalizationAdmit = () => {
  const navigate = useNavigate()

  const handleSubmit = () => {
    toast.success('住院登记成功')
    navigate('/merchant/his/hospitalization')
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">住院登记</h2>
        <Button variant="outline" onClick={() => navigate.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
      </div>
      <Card>
        <CardContent className="p-6">
          <p className="text-gray-500">住院登记页面 - 功能开发中...</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default HospitalizationAdmit
