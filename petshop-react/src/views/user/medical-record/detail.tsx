import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Download,
  Printer,
  FileText,
  Clock,
  User,
  House,
  File,
  PawPrint
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getUserMedicalRecordDetail } from '@/api/medical'
import styles from './detail.module.css'

interface UserMedicalRecordView {
  id: number
  petName?: string
  visitDate?: string
  departmentName?: string
  doctorName?: string
  status: string
  symptoms?: string
  diagnosis?: string
  treatment?: string
  followUpDate?: string
  attachments?: Array<{
    id: number
    fileName: string
    fileType: string
    fileSize: number
    fileUrl: string
    createdAt: string
  }>
}

const getStatusBadgeVariant = (
  status: string
): 'success' | 'warning' | 'secondary' | 'destructive' => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'pending':
      return 'warning'
    case 'cancelled':
      return 'destructive'
    default:
      return 'secondary'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'pending':
      return '进行中'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

const UserMedicalRecordDetail = () => {
  const navigate = useNavigate()
  const { id: rawId } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [medicalRecord, setMedicalRecord] = useState<UserMedicalRecordView | null>(null)

  useEffect(() => {
    const recordId = Number(rawId)
    if (!Number.isFinite(recordId) || recordId <= 0) {
      toast.error('无效的医疗记录 ID')
      setMedicalRecord(null)
      navigate(-1)
      return
    }

    let active = true
    setLoading(true)
    setMedicalRecord(null)
    getUserMedicalRecordDetail(recordId)
      .then((res: any) => {
        if (!active) return
        const data = res?.code === 200 ? res.data : res
        setMedicalRecord({
          ...data,
          visitDate: data.visitDate || data.createdAt,
          doctorName: data.doctorName || data.veterinarianName,
          symptoms: data.symptoms || data.chiefComplaint,
          diagnosis: data.diagnosis || data.initialDiagnosis,
          treatment: data.treatment || data.treatmentPlan,
          attachments: data.attachments || []
        })
      })
      .catch(() => {
        if (active) toast.error('获取医疗记录详情失败')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [rawId, navigate])

  const handleBack = () => navigate(-1)
  const handlePrint = () => window.print()
  const handleDownload = (fileUrl: string, fileName: string) => {
    const link = document.createElement('a')
    link.href = fileUrl
    link.download = fileName
    link.click()
  }

  const attachments = medicalRecord?.attachments || []

  return (
    <div className={`min-h-screen bg-gray-50 px-4 py-8 ${styles.page}`}>
      {loading ? (
        <div className="max-w-7xl mx-auto flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      ) : (
        medicalRecord && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={handleBack}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">医疗记录详情</h1>
                  <p className="text-sm text-gray-500 mt-1">就诊编号：{medicalRecord.id}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-2" />
                  打印
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="flex flex-row items-center justify-between p-6 pb-3">
                    <h3 className="text-lg font-semibold">基本信息</h3>
                    <Badge variant={getStatusBadgeVariant(medicalRecord.status)} className="text-base px-3 py-1">
                      {getStatusText(medicalRecord.status)}
                    </Badge>
                  </div>
                  <div className="p-6 pt-0">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <PawPrint className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="text-sm text-gray-500">宠物名称</span>
                          <p className="font-medium text-gray-900">{medicalRecord.petName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="text-sm text-gray-500">就诊日期</span>
                          <p className="font-medium text-gray-900">{medicalRecord.visitDate}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <House className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="text-sm text-gray-500">科室</span>
                          <p className="font-medium text-gray-900">{medicalRecord.departmentName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="text-sm text-gray-500">医生</span>
                          <p className="font-medium text-gray-900">{medicalRecord.doctorName}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="p-6 pb-2">
                    <h3 className="text-lg font-semibold">SOAP 病历记录</h3>
                  </div>
                  <div className="p-6 space-y-4 pt-2">
                    {[
                      { letter: 'S', label: '主观资料 (Subjective)', value: medicalRecord.symptoms, badge: 'bg-green-500', border: 'border-green-500' },
                      { letter: 'O', label: '客观资料 (Objective)', value: medicalRecord.diagnosis, badge: 'bg-blue-500', border: 'border-blue-500' },
                      { letter: 'A', label: '评估 (Assessment)', value: medicalRecord.diagnosis, badge: 'bg-amber-500', border: 'border-amber-500' },
                      { letter: 'P', label: '计划 (Plan)', value: medicalRecord.treatment, badge: 'bg-purple-500', border: 'border-purple-500' }
                    ].map((section) => (
                      <div
                        key={section.letter}
                        className={`p-4 bg-gray-50 rounded-lg border-l-4 ${section.border}`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span
                            className={`w-7 h-7 rounded-full ${section.badge} text-white flex items-center justify-center text-sm font-bold`}
                          >
                            {section.letter}
                          </span>
                          <span className="font-medium text-gray-900">{section.label}</span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">{section.value || '无'}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {attachments.length > 0 && (
                  <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                    <div className="p-6 pb-2 flex items-center gap-2">
                      <File className="w-5 h-5" />
                      <h3 className="text-lg font-semibold">附件列表</h3>
                    </div>
                    <div className="p-4">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="p-3 text-left font-medium">文件名</th>
                            <th className="p-3 text-left font-medium w-28">类型</th>
                            <th className="p-3 text-left font-medium w-24">大小</th>
                            <th className="p-3 text-left font-medium w-40">上传时间</th>
                            <th className="p-3 text-center font-medium w-28">操作</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attachments.map((row) => (
                            <tr key={row.id} className="border-b last:border-0">
                              <td className="p-3 font-medium">{row.fileName}</td>
                              <td className="p-3">{row.fileType}</td>
                              <td className="p-3">{(row.fileSize / 1024).toFixed(2)} KB</td>
                              <td className="p-3 text-sm text-gray-500">{row.createdAt}</td>
                              <td className="p-3 text-center">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDownload(row.fileUrl, row.fileName)}
                                >
                                  <Download className="w-4 h-4 mr-1" />
                                  下载
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="p-6 pb-2">
                    <h3 className="text-lg font-semibold">相关处方</h3>
                  </div>
                  <div className="p-6">
                    {!attachments.length ? (
                      <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                        <FileText className="w-12 h-12 text-gray-300 mb-3" />
                        <p>暂无处方记录</p>
                      </div>
                    ) : (
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="p-3 text-left font-medium">处方名称</th>
                            <th className="p-3 text-center font-medium w-28">操作</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attachments.map((row) => (
                            <tr key={row.id} className="border-b last:border-0">
                              <td className="p-3 font-medium">{row.fileName}</td>
                              <td className="p-3 text-center">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDownload(row.fileUrl, row.fileName)}
                                >
                                  <Download className="w-4 h-4 mr-1" />
                                  下载
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="p-6 pb-2">
                    <h3 className="text-lg font-semibold">相关检查</h3>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                      <FileText className="w-12 h-12 text-gray-300 mb-3" />
                      <p>暂无检查记录</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="p-6 pb-2">
                    <h3 className="text-lg font-semibold">就诊摘要</h3>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-500">就诊日期</span>
                      <p className="font-medium text-gray-900">{medicalRecord.visitDate}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-500">科室</span>
                      <p className="font-medium text-gray-900">{medicalRecord.departmentName}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-500">医生</span>
                      <p className="font-medium text-gray-900">{medicalRecord.doctorName}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-500">状态</span>
                      <div className="mt-1">
                        <Badge variant={getStatusBadgeVariant(medicalRecord.status)}>
                          {getStatusText(medicalRecord.status)}
                        </Badge>
                      </div>
                    </div>
                    {medicalRecord.followUpDate && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-500">复诊日期</span>
                        <p className="font-medium text-gray-900">{medicalRecord.followUpDate}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="p-6 pb-2">
                    <h3 className="text-lg font-semibold">快捷操作</h3>
                  </div>
                  <div className="p-6 space-y-3">
                    <Button className="w-full" onClick={handlePrint}>
                      <Printer className="w-4 h-4 mr-2" />
                      打印病历
                    </Button>
                    <Button variant="outline" className="w-full" onClick={handleBack}>
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      返回列表
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {!loading && !medicalRecord && (
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center py-20">
          <FileText className="w-16 h-16 text-gray-300 mb-4" />
          <p className="text-gray-500">医疗记录不存在</p>
        </div>
      )}
    </div>
  )
}

export default UserMedicalRecordDetail
