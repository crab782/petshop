import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Printer, Download, ArrowLeft, Edit } from 'lucide-react'
import { getMedicalRecordDetail, type MedicalRecord } from '@/api/his'
import { exportMerchantMedicalRecord } from '@/api/merchant-medical'
import { toast } from 'sonner'

const MedicalRecordDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recordId = Number(id)

  const [record, setRecord] = useState<MedicalRecord | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const statusMap: Record<string, { text: string; variant: string }> = {
    initial: { text: '初诊', variant: 'outline' },
    treatment: { text: '治疗中', variant: 'secondary' },
    completed: { text: '已完成', variant: 'default' },
    archived: { text: '已归档', variant: 'outline' }
  }

  const fetchDetail = useCallback(async () => {
    if (!Number.isFinite(recordId) || recordId <= 0) {
      setRecord(null)
      return
    }
    setDetailLoading(true)
    try {
      const res = await getMedicalRecordDetail(recordId)
      setRecord((res as any).data)
    } catch (error) {
      console.error('获取病历详情失败:', error)
      toast.error('获取病历详情失败')
    } finally {
      setDetailLoading(false)
    }
  }, [recordId])

  const handlePrint = () => {
    if (!record) return

    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      toast.error('无法打开打印窗口，请检查浏览器设置')
      return
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>病历详情 - ${record.petName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { text-align: center; color: #333; }
          h2 { color: #666; border-bottom: 2px solid #333; padding-bottom: 10px; margin-top: 30px; }
          .section { margin: 20px 0; }
          .item { margin: 10px 0; }
          .label { font-weight: bold; color: #666; display: inline-block; width: 150px; }
          .value { color: #333; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <h1>宠物病历详情</h1>
        <div class="section">
          <h2>基本信息</h2>
          <div class="item"><span class="label">病历编号:</span><span class="value">${record.id}</span></div>
          <div class="item"><span class="label">宠物名称:</span><span class="value">${record.petName}</span></div>
          <div class="item"><span class="label">宠物类型:</span><span class="value">${record.petType}</span></div>
          <div class="item"><span class="label">主人姓名:</span><span class="value">${record.ownerName}</span></div>
          <div class="item"><span class="label">创建时间:</span><span class="value">${record.createTime}</span></div>
          <div class="item"><span class="label">状态:</span><span class="value">${statusMap[record.status]?.text || record.status}</span></div>
        </div>
        <div class="section">
          <h2>诊断信息</h2>
          <div class="item"><span class="label">主诉:</span><span class="value">${record.chiefComplaint || '暂无'}</span></div>
          <div class="item"><span class="label">初步诊断:</span><span class="value">${record.initialDiagnosis || '暂无'}</span></div>
        </div>
        <div class="section">
          <h2>治疗方案</h2>
          <div class="value">${record.treatmentPlan || '暂无'}</div>
        </div>
        <div class="no-print" style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; background: #409EFF; color: white; border: none; border-radius: 4px;">打印</button>
          <button onclick="window.close()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; margin-left: 10px; background: #909399; color: white; border: none; border-radius: 4px;">关闭</button>
        </div>
      </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  const handleExport = async () => {
    try {
      const response = await exportMerchantMedicalRecord(recordId)
      const blob = response as unknown as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `病历_${record?.petName || recordId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('导出成功')
    } catch (error) {
      console.error('导出失败:', error)
      toast.error('导出失败，请重试')
    }
  }

  const handleEdit = () => {
    navigate(`/merchant/his/medical-record/edit/${recordId}`)
  }

  const handleBack = () => {
    navigate(-1)
  }

  useEffect(() => {
    if (recordId) {
      void fetchDetail()
    }
  }, [recordId, fetchDetail])

  if (detailLoading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            加载中...
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!record) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            暂无病历数据
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">病历详情</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            打印
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            导出
          </Button>
          <Button onClick={handleEdit}>
            <Edit className="h-4 w-4 mr-2" />
            编辑
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="border-b pb-3">
              <h3 className="text-lg font-semibold text-gray-800">基本信息</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">病历编号</span>
                <span className="text-sm text-gray-900">{record.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">创建时间</span>
                <span className="text-sm text-gray-900">{record.createTime}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">宠物名称</span>
                <span className="text-sm text-gray-900">{record.petName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">宠物类型</span>
                <span className="text-sm text-gray-900">{record.petType}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">主人姓名</span>
                <span className="text-sm text-gray-900">{record.ownerName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">联系电话</span>
                <span className="text-sm text-gray-900">{record.ownerPhone || '-'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">状态</span>
                <Badge variant={statusMap[record.status]?.variant as any}>
                  {statusMap[record.status]?.text}
                </Badge>
              </div>
            </div>

            <div className="border-b pb-3 mt-6">
              <h3 className="text-lg font-semibold text-gray-800">病情信息</h3>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-600">主诉:</span>
                <span className="text-sm text-gray-900 ml-2">{record.chiefComplaint || '-'}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-600">初步诊断:</span>
                <p className="text-sm text-gray-900 mt-1">{record.initialDiagnosis || '-'}</p>
              </div>
            </div>

            <div className="border-b pb-3 mt-6">
              <h3 className="text-lg font-semibold text-gray-800">治疗方案</h3>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-600">治疗方案:</span>
                <p className="text-sm text-gray-900 mt-1">{record.treatmentPlan || '-'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-600">医嘱建议:</span>
                <p className="text-sm text-gray-900 mt-1">{(record as any).advice || '-'}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default MedicalRecordDetail
