import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Printer, Edit, ClipboardCheck } from 'lucide-react'
import { getHospitalizationDetail, dischargeHospitalization, type Hospitalization } from '@/api/his'
import { toast } from 'sonner'

const HospitalizationDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const recordId = Number(id)

  const [hospitalization, setHospitalization] = useState<Hospitalization | null>(null)
  const [loading, setLoading] = useState(false)
  const [discharging, setDischarging] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    hospitalized: { text: '住院中', className: 'bg-blue-100 text-blue-800' },
    discharged: { text: '已出院', className: 'bg-green-100 text-green-800' },
    critical: { text: '病危', className: 'bg-red-100 text-red-800' }
  }

  const loadDetail = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getHospitalizationDetail(recordId)
      setHospitalization((res as any).data)
    } catch (error) {
      console.error('获取住院详情失败:', error)
      toast.error('获取住院详情失败')
    } finally {
      setLoading(false)
    }
  }, [recordId])

  useEffect(() => {
    loadDetail()
  }, [loadDetail])

  const handleDischarge = async () => {
    if (!confirm('确定要办理出院吗？')) return
    
    setDischarging(true)
    try {
      await dischargeHospitalization(recordId)
      toast.success('出院办理成功')
      loadDetail()
    } catch (error) {
      console.error('出院办理失败:', error)
      toast.error('出院办理失败')
    } finally {
      setDischarging(false)
    }
  }

  const handleEdit = () => {
    navigate(`/merchant/his/hospitalization/admit/${id}`)
  }

  const handlePrint = () => {
    if (!hospitalization) return
    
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
        <title>住院详情 - ${hospitalization.petName}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { text-align: center; color: #333; }
          .section { margin: 20px 0; border-top: 2px solid #333; padding-top: 15px; }
          .info-item { margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background-color: #f5f5f5; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <h1>住院详情</h1>
        <div class="section">
          <div class="info-item"><span class="label">住院编号：</span>${hospitalization.id}</div>
          <div class="info-item"><span class="label">宠物名称：</span>${hospitalization.petName}</div>
          <div class="info-item"><span class="label">宠物类型：</span>${hospitalization.petType}</div>
          <div class="info-item"><span class="label">主人姓名：</span>${hospitalization.ownerName}</div>
          <div class="info-item"><span class="label">联系电话：</span>${hospitalization.ownerPhone}</div>
          <div class="info-item"><span class="label">房间号：</span>${hospitalization.roomNumber}</div>
          <div class="info-item"><span class="label">床位号：</span>${hospitalization.bedNumber}</div>
          <div class="info-item"><span class="label">入院日期：</span>${hospitalization.admissionDate}</div>
          <div class="info-item"><span class="label">预计出院日期：</span>${hospitalization.expectedDischargeDate || '未定'}</div>
          <div class="info-item"><span class="label">状态：</span>${statusMap[hospitalization.status]?.text || hospitalization.status}</div>
        </div>
        <div class="section">
          <h2>诊断信息</h2>
          <p><span class="label">主诉：</span>${hospitalization.chiefComplaint || '暂无'}</p>
          <p><span class="label">诊断结果：</span>${hospitalization.diagnosis || '暂无'}</p>
          <p><span class="label">备注：</span>${hospitalization.notes || '暂无'}</p>
        </div>
        <div class="no-print" style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer;">打印</button>
          <button onclick="window.close()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; margin-left: 10px;">关闭</button>
        </div>
      </body>
      </html>
    `
    
    printWindow.document.write(printContent)
    printWindow.document.close()
  }

  const handleBack = () => navigate(-1)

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

  if (!hospitalization) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6 text-center text-gray-500">
            未找到住院记录
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">住院详情</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            打印
          </Button>
          {hospitalization.status === 'hospitalized' && (
            <>
              <Button variant="outline" onClick={handleEdit}>
                <Edit className="h-4 w-4 mr-2" />
                编辑
              </Button>
              <Button 
                onClick={handleDischarge}
                disabled={discharging}
                className="bg-green-600 text-white hover:bg-green-700"
              >
                <ClipboardCheck className="h-4 w-4 mr-2" />
                {discharging ? '办理中...' : '办理出院'}
              </Button>
            </>
          )}
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 基本信息 */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">基本信息</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">住院编号</span>
                <span className="font-medium">{hospitalization.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">状态</span>
                <Badge className={statusMap[hospitalization.status]?.className}>
                  {statusMap[hospitalization.status]?.text}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">入院日期</span>
                <span className="font-medium">{hospitalization.admissionDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">预计出院日期</span>
                <span className="font-medium">{hospitalization.expectedDischargeDate || '未定'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 宠物信息 */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">宠物信息</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">宠物名称</span>
                <span className="font-medium">{hospitalization.petName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">宠物类型</span>
                <span className="font-medium">{hospitalization.petType}</span>
              </div>
              {hospitalization.petBreed && (
                <div className="flex justify-between">
                  <span className="text-gray-500">宠物品种</span>
                  <span className="font-medium">{hospitalization.petBreed}</span>
                </div>
              )}
              {hospitalization.petAge && (
                <div className="flex justify-between">
                  <span className="text-gray-500">年龄</span>
                  <span className="font-medium">{hospitalization.petAge} 岁</span>
                </div>
              )}
              {hospitalization.petWeight && (
                <div className="flex justify-between">
                  <span className="text-gray-500">体重</span>
                  <span className="font-medium">{hospitalization.petWeight} kg</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 主人信息 */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">主人信息</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">主人姓名</span>
                <span className="font-medium">{hospitalization.ownerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">联系电话</span>
                <span className="font-medium">{hospitalization.ownerPhone}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 住院位置 */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">住院位置</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">房间号</span>
                <span className="font-medium">{hospitalization.roomNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">床位号</span>
                <span className="font-medium">{hospitalization.bedNumber}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 诊断信息 */}
      <Card className="mt-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">诊断信息</h3>
          <div className="space-y-4">
            <div>
              <span className="text-gray-500 block mb-1">主诉</span>
              <p className="text-gray-800">{hospitalization.chiefComplaint || '暂无'}</p>
            </div>
            <div>
              <span className="text-gray-500 block mb-1">诊断结果</span>
              <p className="text-gray-800">{hospitalization.diagnosis || '暂无'}</p>
            </div>
            {hospitalization.notes && (
              <div>
                <span className="text-gray-500 block mb-1">备注</span>
                <p className="text-gray-800">{hospitalization.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default HospitalizationDetail
