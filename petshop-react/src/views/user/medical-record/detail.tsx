import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Download,
  FileText,
  Loader2,
  PawPrint,
  Printer,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { getUserMedicalRecordDetail, type MedicalRecord } from '@/api/medical'
import styles from './detail.module.css'

const statusTexts: Record<string, string> = {
  in_treatment: '治疗中',
  hospitalized: '住院中',
  discharged: '已出院',
  referred: '已转诊',
  completed: '已完成',
}

const getStatusVariant = (
  status?: string
): 'default' | 'success' | 'warning' | 'secondary' | 'destructive' => {
  switch (status) {
    case 'completed':
    case 'discharged':
      return 'success'
    case 'in_treatment':
      return 'default'
    case 'hospitalized':
      return 'warning'
    case 'referred':
      return 'secondary'
    default:
      return 'secondary'
  }
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN')
}

type RecordWithExtras = MedicalRecord & {
  doctorName?: string
  diagnosis?: string
  treatment?: string
  visitDate?: string
  followUpDate?: string
  attachments?: Array<{
    id: number
    fileName: string
    fileType?: string
    fileSize?: number
    fileUrl: string
    createdAt?: string
    uploadedAt?: string
  }>
}

const UserMedicalRecordDetail = () => {
  const navigate = useNavigate()
  const { id: rawId } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [record, setRecord] = useState<RecordWithExtras | null>(null)

  useEffect(() => {
    const recordId = Number(rawId)
    if (!Number.isFinite(recordId) || recordId <= 0) {
      toast.error('无效的医疗记录 ID')
      setRecord(null)
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    setRecord(null)
    getUserMedicalRecordDetail(recordId)
      .then((res) => {
        if (!active) return
        setRecord((res as unknown as RecordWithExtras) || null)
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
  }, [rawId])

  const handleBack = () => navigate(-1)
  const handlePrint = () => window.print()
  const handleDownload = (fileUrl: string, fileName: string) => {
    const link = document.createElement('a')
    link.href = fileUrl
    link.download = fileName
    link.click()
  }

  const attachments = record?.attachments || []
  const prescriptions = record?.prescriptions || []
  const examinations = record?.examinations || []

  const soapSections = record
    ? [
        {
          letter: 'S',
          label: '主观资料 (Subjective)',
          value: record.chiefComplaint || '无',
          badge: 'bg-green-500',
        },
        {
          letter: 'O',
          label: '客观资料 (Objective)',
          value: record.physicalExamination || record.presentIllnessHistory || '无',
          badge: 'bg-blue-500',
        },
        {
          letter: 'A',
          label: '评估 (Assessment)',
          value: record.initialDiagnosis || record.diagnosis || '无',
          badge: 'bg-amber-500',
        },
        {
          letter: 'P',
          label: '计划 (Plan)',
          value: record.treatmentPlan || record.treatment || record.advice || '无',
          badge: 'bg-purple-500',
        },
      ]
    : []

  return (
    <div className={`min-h-screen bg-muted/30 px-4 py-8 ${styles.page}`}>
      {loading ? (
        <div className="mx-auto flex max-w-6xl items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          加载中...
        </div>
      ) : record ? (
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-background p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="返回"
                onClick={handleBack}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">医疗记录详情</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  病历编号：{record.recordNo || record.id}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                打印
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/user/medical-record')}>
                返回列表
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-lg">基本信息</CardTitle>
                  <Badge variant={getStatusVariant(record.status)}>
                    {statusTexts[record.status] || record.status || '-'}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <PawPrint className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm text-muted-foreground">宠物名称</div>
                        <div className="font-medium">{record.petName || '-'}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm text-muted-foreground">就诊日期</div>
                        <div className="font-medium">{formatDate(record.createdAt || record.visitDate)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <PawPrint className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm text-muted-foreground">科室</div>
                        <div className="font-medium">{record.departmentName || '-'}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm text-muted-foreground">主治医生</div>
                        <div className="font-medium">
                          {record.veterinarianName || record.doctorName || '-'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <PawPrint className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm text-muted-foreground">宠物信息</div>
                        <div className="font-medium">
                          {[record.petType, record.petBreed, record.petGender]
                            .filter(Boolean)
                            .join(' / ') || '-'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm text-muted-foreground">主人</div>
                        <div className="font-medium">
                          {record.petOwner || '-'}
                          {record.ownerPhone ? `（${record.ownerPhone}）` : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">SOAP 病历记录</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {soapSections.map((section) => (
                    <div key={section.letter} className="rounded-lg border-l-4 bg-muted/50 p-4">
                      <div className="mb-2 flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white ${section.badge}`}
                        >
                          {section.letter}
                        </span>
                        <span className="font-medium">{section.label}</span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                        {section.value}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">相关处方</CardTitle>
                </CardHeader>
                <CardContent>
                  {prescriptions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                      <FileText className="mb-3 h-12 w-12 opacity-40" />
                      <p>暂无处方记录</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {prescriptions.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-b-0"
                        >
                          <div>
                            <div className="font-medium">
                              {item.prescriptionNo || `处方 #${item.id}`}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {item.usage} {item.frequency} {item.duration}
                              {item.durationUnit}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span>¥{Number(item.totalAmount || 0).toFixed(2)}</span>
                            <Badge variant="outline">{item.status}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">相关检查</CardTitle>
                </CardHeader>
                <CardContent>
                  {examinations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                      <FileText className="mb-3 h-12 w-12 opacity-40" />
                      <p>暂无检查记录</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {examinations.map((item) => (
                        <div key={item.id} className="rounded-lg border p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium">{item.examinationName}</span>
                            <Badge variant="outline">{item.status}</Badge>
                          </div>
                          {item.conclusion && (
                            <p className="mt-2 text-sm text-muted-foreground">{item.conclusion}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {attachments.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">附件</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {attachments.map((file) => (
                      <div
                        key={file.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3"
                      >
                        <div>
                          <div className="font-medium">{file.fileName}</div>
                          <div className="text-xs text-muted-foreground">
                            {file.fileType || '文件'} · {file.fileSize ? `${(file.fileSize / 1024).toFixed(1)} KB` : '-'} ·{' '}
                            {formatDate(file.uploadedAt || file.createdAt)}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(file.fileUrl, file.fileName)}
                        >
                          <Download className="mr-1 h-4 w-4" />
                          下载
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">就诊摘要</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="text-muted-foreground">初步诊断</div>
                    <div className="mt-1 font-medium">
                      {record.initialDiagnosis || record.diagnosis || '-'}
                    </div>
                  </div>
                  {record.advice && (
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">医嘱</div>
                      <div className="mt-1 font-medium">{record.advice}</div>
                    </div>
                  )}
                  {record.presentIllnessHistory && (
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">现病史</div>
                      <div className="mt-1 font-medium">{record.presentIllnessHistory}</div>
                    </div>
                  )}
                  {(record.temperature || record.weight) && (
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">体征</div>
                      <div className="mt-1 font-medium">
                        体温 {record.temperature ?? '-'}℃ · 体重 {record.weight ?? '-'}kg
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">快捷操作</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button type="button" className="w-full" onClick={handlePrint}>
                    <Printer className="mr-2 h-4 w-4" />
                    打印病历
                  </Button>
                  <Button type="button" variant="outline" className="w-full" onClick={handleBack}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    返回
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center py-20 text-muted-foreground">
          <FileText className="mb-4 h-16 w-16 opacity-30" />
          <p className="mb-4">医疗记录不存在</p>
          <Button type="button" onClick={() => navigate('/user/medical-record')}>
            返回病历列表
          </Button>
        </div>
      )}
    </div>
  )
}

export default UserMedicalRecordDetail
