import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Printer, FileText, Stethoscope } from 'lucide-react'
import { getTreatmentDetail, completeTreatment, type Treatment } from '@/api/his'
import { toast } from 'sonner'

const TreatmentDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recordId = Number(id)

  const [treatment, setTreatment] = useState<Treatment | null>(null)
  const [loading, setLoading] = useState(false)
  const [completing, setCompleting] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待接诊', className: 'bg-blue-100 text-blue-800' },
    in_progress: { text: '治疗中', className: 'bg-yellow-100 text-yellow-800' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-800' },
    cancelled: { text: '已取消', className: 'bg-red-100 text-red-800' }
  }

  const loadTreatment = useCallback(async () => {
    if (!recordId) return
    setLoading(true)
    try {
      const res = await getTreatmentDetail(recordId)
      setTreatment((res as any).data)
    } catch (error) {
      console.error('获取诊疗详情失败:', error)
      toast.error('获取诊疗详情失败')
    } finally {
      setLoading(false)
    }
  }, [recordId])

  useEffect(() => {
    loadTreatment()
  }, [loadTreatment])

  const handleComplete = async () => {
    if (!treatment || treatment.status === 'completed') return
    
    if (!window.confirm('确认完成该诊疗吗？')) return

    setCompleting(true)
    try {
      await completeTreatment(recordId)
      toast.success('诊疗已完成')
      loadTreatment()
    } catch (error) {
      console.error('完成诊疗失败:', error)
      toast.error('完成诊疗失败')
    } finally {
      setCompleting(false)
    }
  }

  const handlePrint = () => {
    if (!treatment) return

    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      toast.error('无法打开打印窗口')
      return
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>诊疗记录 - ${treatment.petName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { text-align: center; }
          .info { margin: 20px 0; }
          .section { margin-top: 20px; border-top: 1px solid #ddd; padding-top: 10px; }
        </style>
      </head>
      <body>
        <h1>诊疗记录单</h1>
        <div class="info">
          <p><strong>诊疗编号：</strong>${treatment.id}</p>
          <p><strong>宠物名称：</strong>${treatment.petName}</p>
          <p><strong>宠物类型：</strong>${treatment.petType}</p>
          <p><strong>主人姓名：</strong>${treatment.ownerName}</p>
          <p><strong>诊疗医生：</strong>${treatment.doctorName}</p>
          <p><strong>诊疗类型：</strong>${treatment.treatmentType}</p>
          <p><strong>状态：</strong>${statusMap[treatment.status]?.text}</p>
          <p><strong>创建时间：</strong>${treatment.createTime}</p>
        </div>
        <div class="section">
          <h3>诊断结果</h3>
          <p>${treatment.diagnosis}</p>
        </div>
        <div class="section">
          <h3>治疗方案</h3>
          <p>${treatment.treatmentPlan}</p>
        </div>
        <div class="section">
          <h3>处方</h3>
          <p>${treatment.prescription}</p>
        </div>
      </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  const handleEdit = () => {
    navigate(`/merchant/his/treatment/edit/${recordId}`)
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-500">加载中...</span>
        </div>
      </div>
    )
  }

  if (!treatment) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-gray-500">
          未找到诊疗记录
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">诊疗详情</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleEdit}>
            <FileText className="h-4 w-4 mr-2" />
            编辑
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            打印
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* 基本信息 */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Stethoscope className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">基本信息</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">诊疗编号</span>
                <span className="text-sm text-gray-900">{treatment.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">宠物名称</span>
                <span className="text-sm text-gray-900">{treatment.petName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">宠物类型</span>
                <span className="text-sm text-gray-900">{treatment.petType}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">主人姓名</span>
                <span className="text-sm text-gray-900">{treatment.ownerName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">诊疗医生</span>
                <span className="text-sm text-gray-900">{treatment.doctorName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">诊疗类型</span>
                <span className="text-sm text-gray-900">
                  {treatment.treatmentType === 'internal' && '内科诊疗'}
                  {treatment.treatmentType === 'surgical' && '外科手术'}
                  {treatment.treatmentType === 'rehabilitation' && '康复治疗'}
                  {treatment.treatmentType === 'other' && '其他'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">状态</span>
                <Badge className={statusMap[treatment.status]?.className}>
                  {statusMap[treatment.status]?.text}
                </Badge>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">创建时间</span>
                <span className="text-sm text-gray-900">{treatment.createTime}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 诊疗信息 */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">诊疗信息</h3>
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-600 block mb-1">诊断结果</span>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">{treatment.diagnosis}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-600 block mb-1">治疗方案</span>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">{treatment.treatmentPlan}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-600 block mb-1">处方</span>
                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">{treatment.prescription}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 操作按钮 */}
        {treatment.status === 'pending' && (
          <div className="flex justify-end gap-3">
            <Button
              onClick={() => navigate(`/merchant/his/treatment/edit/${recordId}`)}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              开始接诊
            </Button>
          </div>
        )}

        {treatment.status === 'in_progress' && (
          <div className="flex justify-end gap-3">
            <Button
              onClick={handleComplete}
              disabled={completing}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              {completing ? '完成中...' : '完成诊疗'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default TreatmentDetail
