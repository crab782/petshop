import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { getExaminationDetail, type Examination } from '@/api/his'
import { toast } from 'sonner'

const ExaminationDetail = () => {
  const { id } = useParams<{ id: string }>()
  const [examination, setExamination] = useState<Examination | null>(null)

  useEffect(() => {
    const examinationId = Number(id)
    if (!Number.isFinite(examinationId) || examinationId <= 0) {
      toast.error('无效的检查 ID')
      setExamination(null)
      return
    }
    let active = true
    setExamination(null)
    getExaminationDetail(examinationId)
      .then(res => {
        if (active) setExamination((res as any).data)
      })
      .catch(() => {
        if (active) toast.error('获取检查详情失败')
      })
    return () => {
      active = false
    }
  }, [id])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">检查详情</h2>
      </div>
      <Card>
        <CardContent className="p-6">
          {examination ? (
            <div>
              <p><strong>检查名称:</strong> {examination.examinationName}</p>
              <p><strong>类型:</strong> {examination.examinationType}</p>
              <p><strong>状态:</strong> {examination.status}</p>
            </div>
          ) : (
            <p className="text-gray-500">暂无数据</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ExaminationDetail
