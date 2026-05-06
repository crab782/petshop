import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { message, Card, Button, Tag, Descriptions, Image, Skeleton, Empty, Timeline, Divider, Row, Col } from 'antd'
import { ArrowLeft, Calendar, User, Building, FileText, Stethoscope, Pill, Image as ImageIcon, Loader2 } from 'lucide-react'
import { getMedicalRecordDetail } from '../../api/user'

interface MedicalRecordDetail {
  id: number
  petId: number
  petName: string
  petType: string
  petBreed: string
  petAge: string
  petWeight: number
  hospitalId: number
  hospitalName: string
  hospitalAddress: string
  doctorId: number
  doctorName: string
  doctorTitle: string
  type: string
  diagnosis: string
  symptoms: string
  treatment: string
  prescription: {
    name: string
    dosage: string
    frequency: string
    duration: string
  }[]
  examinationResults: {
    name: string
    result: string
    reference: string
    status: string
  }[]
  images: string[]
  attachments: {
    name: string
    url: string
  }[]
  visitDate: string
  nextVisitDate: string
  status: string
  notes: string
  createdAt: string
}

const MedicalRecordDetailPage: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [record, setRecord] = useState<MedicalRecordDetail | null>(null)

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  const typeMap: Record<string, string> = {
    checkup: '体检',
    treatment: '诊疗',
    surgery: '手术',
    vaccination: '疫苗',
    other: '其他'
  }

  const statusMap: Record<string, { text: string; color: string }> = {
    pending: { text: '待就诊', color: 'orange' },
    completed: { text: '已完成', color: 'green' },
    cancelled: { text: '已取消', color: 'default' }
  }

  useEffect(() => {
    if (id) {
      loadRecordDetail()
    }
  }, [id])

  const loadRecordDetail = async () => {
    setLoading(true)
    try {
      const data = await getMedicalRecordDetail(parseInt(id!))
      setRecord(data.data)
    } catch {
      message.error('加载病历详情失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Skeleton active />
          <Skeleton active style={{ marginTop: 24 }} />
        </div>
      </div>
    )
  }

  if (!record) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Empty description="病历不存在" />
        </div>
      </div>
    )
  }

  const statusInfo = statusMap[record.status] || { text: record.status, color: 'default' }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>病历详情</h2>
          <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
        </div>

        <Row gutter={24}>
          <Col xs={24} lg={16}>
            <Card style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Stethoscope size={20} style={{ color: '#3b82f6' }} />
                <h3 style={{ fontWeight: 600, margin: 0 }}>诊断信息</h3>
              </div>
              <Descriptions column={2} bordered size="small">
                <Descriptions.Item label="就诊类型">{typeMap[record.type] || record.type}</Descriptions.Item>
                <Descriptions.Item label="就诊日期">{formatDate(record.visitDate)}</Descriptions.Item>
                <Descriptions.Item label="症状" span={2}>{record.symptoms}</Descriptions.Item>
                <Descriptions.Item label="诊断结果" span={2}>
                  <span style={{ fontWeight: 500 }}>{record.diagnosis}</span>
                </Descriptions.Item>
                <Descriptions.Item label="治疗方案" span={2}>{record.treatment}</Descriptions.Item>
                {record.nextVisitDate && (
                  <Descriptions.Item label="复诊日期" span={2}>
                    <Tag color="orange">{formatDate(record.nextVisitDate)}</Tag>
                  </Descriptions.Item>
                )}
              </Descriptions>
            </Card>

            {record.prescription && record.prescription.length > 0 && (
              <Card style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <Pill size={20} style={{ color: '#22c55e' }} />
                  <h3 style={{ fontWeight: 600, margin: 0 }}>处方药品</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {record.prescription.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        padding: 12,
                        background: '#f9fafb',
                        borderRadius: 8
                      }}
                    >
                      <div style={{ fontWeight: 500, marginBottom: 4 }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>
                        用量：{item.dosage} | 频率：{item.frequency} | 疗程：{item.duration}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {record.examinationResults && record.examinationResults.length > 0 && (
              <Card style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <FileText size={20} style={{ color: '#f59e0b' }} />
                  <h3 style={{ fontWeight: 600, margin: 0 }}>检查结果</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {record.examinationResults.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 12px',
                        background: '#f9fafb',
                        borderRadius: 4
                      }}
                    >
                      <span style={{ fontWeight: 500 }}>{item.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <span style={{ color: item.status === 'abnormal' ? '#ef4444' : '#22c55e', fontWeight: 500 }}>
                          {item.result}
                        </span>
                        <span style={{ fontSize: 12, color: '#9ca3af' }}>参考值：{item.reference}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {record.images && record.images.length > 0 && (
              <Card style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                  <ImageIcon size={20} style={{ color: '#8b5cf6' }} />
                  <h3 style={{ fontWeight: 600, margin: 0 }}>检查图片</h3>
                </div>
                <Image.PreviewGroup>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {record.images.map((img, index) => (
                      <Image
                        key={index}
                        src={img}
                        style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 4 }}
                      />
                    ))}
                  </div>
                </Image.PreviewGroup>
              </Card>
            )}
          </Col>

          <Col xs={24} lg={8}>
            <Card style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <User size={20} style={{ color: '#3b82f6' }} />
                <h3 style={{ fontWeight: 600, margin: 0 }}>宠物信息</h3>
              </div>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="名称">{record.petName}</Descriptions.Item>
                <Descriptions.Item label="类型">{record.petType}</Descriptions.Item>
                <Descriptions.Item label="品种">{record.petBreed}</Descriptions.Item>
                <Descriptions.Item label="年龄">{record.petAge}</Descriptions.Item>
                <Descriptions.Item label="体重">{record.petWeight}kg</Descriptions.Item>
              </Descriptions>
            </Card>

            <Card style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Building size={20} style={{ color: '#22c55e' }} />
                <h3 style={{ fontWeight: 600, margin: 0 }}>医院信息</h3>
              </div>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="医院">{record.hospitalName}</Descriptions.Item>
                <Descriptions.Item label="地址">{record.hospitalAddress}</Descriptions.Item>
              </Descriptions>
            </Card>

            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <User size={20} style={{ color: '#f59e0b' }} />
                <h3 style={{ fontWeight: 600, margin: 0 }}>医生信息</h3>
              </div>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="医生">{record.doctorName}</Descriptions.Item>
                <Descriptions.Item label="职称">{record.doctorTitle}</Descriptions.Item>
              </Descriptions>
            </Card>

            {record.notes && (
              <Card style={{ marginTop: 16 }}>
                <h4 style={{ fontWeight: 600, marginBottom: 8 }}>备注</h4>
                <p style={{ color: '#6b7280', margin: 0 }}>{record.notes}</p>
              </Card>
            )}
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default MedicalRecordDetailPage
