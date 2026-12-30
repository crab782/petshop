import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, User, PawPrint, FileText, ClipboardList, Package, BedDouble, Scissors } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getMedicalRecordDetail, type MedicalRecordDetail } from '@/api/medical-record'
import styles from './detail.module.css'

const formatDate = (date: string) => new Date(date).toLocaleDateString('zh-CN')

const formatDateTime = (date: string) =>
  new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })

const MerchantMedicalRecordDetail = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [record, setRecord] = useState<MedicalRecordDetail | null>(null)

  useEffect(() => {
    const recordId = Number(id)
    if (!Number.isFinite(recordId) || recordId <= 0) {
      toast.error('病历ID不存在')
      setRecord(null)
      navigate(-1)
      return
    }

    let active = true
    setLoading(true)
    setRecord(null)
    getMedicalRecordDetail(recordId)
      .then((data: any) => {
        if (active) setRecord(data?.code === 200 ? data.data : data)
      })
      .catch((error) => {
        if (!active) return
        toast.error('加载病历详情失败')
        console.error('加载病历详情失败:', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, navigate])

  const goBack = () => navigate(-1)

  return (
    <div className={`medical-record-detail p-6 ${styles.container}`}>
      <div className="page-header mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={goBack}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
          <h2 className="text-xl font-semibold">病历详情</h2>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        record && (
          <div className="space-y-6">
            <div className="p-6 rounded-lg border bg-card">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <PawPrint className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold">{record.petName}</h3>
                  <p className="text-muted-foreground">
                    {record.petType} · {record.petBreed}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="p-3 rounded-lg bg-gray-50/50">
                  <div className="text-muted-foreground mb-1">性别</div>
                  <div className="font-medium">{record.petGender === 'male' ? '公' : '母'}</div>
                </div>
                <div className="p-3 rounded-lg bg-gray-50/50">
                  <div className="text-muted-foreground mb-1">年龄</div>
                  <div className="font-medium">{record.petAge}岁</div>
                </div>
                <div className="p-3 rounded-lg bg-gray-50/50">
                  <div className="text-muted-foreground mb-1">体重</div>
                  <div className="font-medium">{record.petWeight}kg</div>
                </div>
                <div className="p-3 rounded-lg bg-gray-50/50">
                  <div className="text-muted-foreground mb-1">主人</div>
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {record.ownerName}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-lg border bg-card">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                就诊信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-3">
                  <div>
                    <span className="text-muted-foreground">就诊日期：</span>
                    <span className="font-medium">{formatDate(record.visitDate)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">接诊医生：</span>
                    <span className="font-medium">{record.doctorName}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">就诊类型：</span>
                    <Badge variant="outline">{record.visitType}</Badge>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-muted-foreground">主诉：</span>
                    <span>{record.chiefComplaint}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">诊断：</span>
                    <span className="font-medium">{record.diagnosis}</span>
                  </div>
                </div>
              </div>
            </div>

            {record.examinations && record.examinations.length > 0 && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5" />
                  检查记录
                </h3>
                <div className="space-y-4">
                  {record.examinations.map((exam) => (
                    <div key={exam.id} className="p-4 rounded-lg bg-gray-50/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{exam.examName}</span>
                        <span className="text-xs text-muted-foreground">{formatDateTime(exam.examDate)}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">{exam.result}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {record.prescriptions && record.prescriptions.length > 0 && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  处方记录
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50/50">
                        <th className="h-10 px-4 text-left font-medium text-gray-500">药品名称</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">规格</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">数量</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">用法</th>
                      </tr>
                    </thead>
                    <tbody>
                      {record.prescriptions.map((item) => (
                        <tr key={item.id} className="border-b">
                          <td className="px-4 py-3">{item.medicineName}</td>
                          <td className="px-4 py-3">{item.specification}</td>
                          <td className="px-4 py-3">
                            {item.quantity}
                            {item.unit}
                          </td>
                          <td className="px-4 py-3">{item.dosage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {record.hospitalizations && record.hospitalizations.length > 0 && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <BedDouble className="w-5 h-5" />
                  住院记录
                </h3>
                <div className="space-y-4">
                  {record.hospitalizations.map((hosp) => (
                    <div key={hosp.id} className="p-4 rounded-lg bg-gray-50/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">笼位: {hosp.cageNumber}</span>
                        <Badge variant={hosp.status === 'hospitalized' ? 'default' : 'success'}>
                          {hosp.status === 'hospitalized' ? '住院中' : '已出院'}
                        </Badge>
                      </div>
                      <div className="text-sm space-y-1">
                        <div>
                          <span className="text-muted-foreground">入院日期：</span>
                          {formatDate(hosp.admissionDate)}
                        </div>
                        {hosp.dischargeDate && (
                          <div>
                            <span className="text-muted-foreground">出院日期：</span>
                            {formatDate(hosp.dischargeDate)}
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">诊断：</span>
                          {hosp.diagnosis}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {record.surgeries && record.surgeries.length > 0 && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <Scissors className="w-5 h-5" />
                  手术记录
                </h3>
                <div className="space-y-4">
                  {record.surgeries.map((surgery) => (
                    <div key={surgery.id} className="p-4 rounded-lg bg-gray-50/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{surgery.surgeryName}</span>
                        <Badge variant={surgery.status === 'completed' ? 'success' : 'warning'}>
                          {surgery.status === 'completed' ? '已完成' : '进行中'}
                        </Badge>
                      </div>
                      <div className="text-sm space-y-1">
                        <div>
                          <span className="text-muted-foreground">手术日期：</span>
                          {formatDateTime(surgery.surgeryDate)}
                        </div>
                        <div>
                          <span className="text-muted-foreground">主刀医生：</span>
                          {surgery.surgeonName}
                        </div>
                        <div>
                          <span className="text-muted-foreground">手术室：</span>
                          {surgery.roomName}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {record.notes && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4">备注</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{record.notes}</p>
              </div>
            )}
          </div>
        )
      )}

      {!loading && !record && (
        <div className="text-center py-12 text-muted-foreground">未找到病历信息</div>
      )}
    </div>
  )
}

export default MerchantMedicalRecordDetail
