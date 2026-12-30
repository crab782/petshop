import { useState, useEffect , useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Row,
  Col,
  Image,
  Descriptions,
  Button,
  Space,
  Tag,
  Rate,
  Avatar,
  message,
  Skeleton,
  Divider,
  Timeline,
  Modal,
  Form,
  Select,
  DatePicker,
  Input
} from 'antd'
import type { Dayjs } from 'dayjs'
import {
  ShopOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  StarOutlined,
  PhoneOutlined,
  LeftOutlined,
  CalendarOutlined,
  UserOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import {
  getServiceById,
  getMerchantInfoById,
  getMerchantReviewsById,
  getMerchantServicesById,
  createUserAppointment,
  type Service,
  type MerchantInfo,
  type MerchantReview
} from '../../api/user'
import { getUserPets, type Pet } from '../../api/user'

const ServiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const serviceId = Number(id)
  const hasValidId = Number.isFinite(serviceId) && serviceId > 0
  const [service, setService] = useState<Service | null>(null)
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null)
  const [reviews, setReviews] = useState<MerchantReview[]>([])
  const [relatedServices, setRelatedServices] = useState<Service[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(false)
  const [appointmentModalVisible, setAppointmentModalVisible] = useState(false)
  const [appointmentForm] = Form.useForm()

  const loadServiceDetailRef = useRef<(serviceId: number) => Promise<void>>(async () => {})

  useEffect(() => {
    if (hasValidId) {
      void loadServiceDetailRef.current(serviceId)
    } else {
      setService(null)
      setLoading(false)
    }
  }, [hasValidId, serviceId])

  const loadServiceDetail = async (serviceId: number) => {
    try {
      setLoading(true)
      const [serviceRes, reviewsRes] = await Promise.all([
        getServiceById(serviceId),
        getMerchantReviewsById(serviceId).catch(() => null)
      ])

      if ((serviceRes as any).code === 200 && (serviceRes as any).data) {
        setService((serviceRes as any).data)
        loadMerchant((serviceRes as any).data.merchantId)
        loadRelatedServices((serviceRes as any).data.merchantId)
      }

      if (reviewsRes && reviewsRes.code === 200) {
        setReviews(reviewsRes.data || [])
      }
    } catch (error) {
      console.error('Failed to load service detail:', error)
      message.error('加载服务详情失败')
    } finally {
      setLoading(false)
    }
  }
  loadServiceDetailRef.current = loadServiceDetail

  const loadMerchant = async (merchantId: number) => {
    try {
      const response = await getMerchantInfoById(merchantId)
      if ((response as any).code === 200 && (response as any).data) {
        setMerchant((response as any).data)
      }
    } catch (error) {
      console.error('Failed to load merchant:', error)
    }
  }

  const loadRelatedServices = async (merchantId: number) => {
    try {
      const response = await getMerchantServicesById(merchantId)
      if ((response as any).code === 200 && (response as any).data) {
        setRelatedServices((response as any).data.filter(s => s.id !== serviceId).slice(0, 4))
      }
    } catch (error) {
      console.error('Failed to load related services:', error)
    }
  }

  const loadUserPets = async () => {
    try {
      const response = await getUserPets()
      if ((response as any).code === 200) {
        setPets((response as any).data || [])
      }
    } catch (error) {
      console.error('Failed to load pets:', error)
    }
  }

  const handleAppointment = () => {
    loadUserPets()
    appointmentForm.resetFields()
    appointmentForm.setFieldsValue({
      appointmentTime: dayjs()
    })
    setAppointmentModalVisible(true)
  }

  const handleSubmitAppointment = async () => {
    try {
      const values = await appointmentForm.validateFields()
      const response = await createUserAppointment({
        serviceId: serviceId,
        petId: values.petId,
        appointmentTime: dayjs(values.appointmentTime).format('YYYY-MM-DD HH:mm:ss'),
        notes: values.notes
      })

      if (response.code === 200) {
        message.success('预约申请成功')
        setAppointmentModalVisible(false)
        navigate('/user/appointments')
      }
    } catch (error: any) {
      if (!error.message || !error.message.includes('Validation')) {
        console.error('Failed to create appointment:', error)
        message.error('预约失败')
      }
    }
  }

  const getServiceTypeTag = (type?: string) => {
    if (!type) return null
    const typeMap: Record<string, { color: string; text: string }> = {
      grooming: { color: 'blue', text: '美容' },
      medical: { color: 'red', text: '医疗' },
      boarding: { color: 'green', text: '寄养' },
      training: { color: 'orange', text: '训练' },
      transportation: { color: 'purple', text: '接送' },
      funeral: { color: 'default', text: '殡葬' },
      other: { color: 'default', text: '其他' }
    }
    const config = typeMap[type] || { color: 'default', text: type }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  if (loading) {
    return <Skeleton active paragraph={{ rows: 16 }} />
  }

  if (!service) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <h2>服务不存在</h2>
          <Button type="primary" onClick={() => navigate('/user/services')}>
            返回首页
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Button
        icon={<LeftOutlined />}
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        返回
      </Button>

      <Row gutter={[24, 24]}>
        <Col span={12}>
          <Card>
            <Image
              src={service.image || 'https://via.placeholder.com/500x500'}
              width="100%"
              height={500}
              style={{ objectFit: 'cover' }}
              fallback="https://via.placeholder.com/500x500"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <div style={{ marginBottom: 16 }}>
              {getServiceTypeTag(service.serviceType)}
            </div>

            <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>
              {service.name}
            </h1>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 28, fontWeight: 600, color: '#ff4d4f' }}>
                ¥{service.price}
              </div>
              <div style={{ color: '#999', marginTop: 4 }}>
                {service.availableCapacity !== undefined && (
                  <span>
                    可预约：{service.availableCapacity}/{service.maxCapacity} | 
                  </span>
                )}
                {service.duration && (
                  <span>
                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                    时长：{service.duration}分钟
                  </span>
                )}
              </div>
            </div>

            {service.rating && (
              <div style={{ marginBottom: 16 }}>
                <Rate disabled defaultValue={service.rating / 20} />
                <span style={{ marginLeft: 8, color: '#999' }}>
                  {service.rating}分 ({service.reviewCount}条评价)
                </span>
              </div>
            )}

            <div style={{ marginBottom: 16, color: '#666' }}>
              <div style={{ marginBottom: 8 }}>
                <ShopOutlined style={{ marginRight: 8 }} />
                商家：{service.merchantName}
              </div>
              {service.distance !== undefined && (
                <div>
                  <EnvironmentOutlined style={{ marginRight: 8 }} />
                  距离：{service.distance.toFixed(1)}km
                </div>
              )}
            </div>

            <Button
              type="primary"
              size="large"
              block
              icon={<CalendarOutlined />}
              onClick={handleAppointment}
            >
              立即预约
            </Button>
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 24 }} title="服务详情">
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
          {service.description || '暂无服务描述'}
        </div>
      </Card>

      {service.requirements && (
        <Card style={{ marginTop: 16 }} title="服务要求">
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
            {service.requirements}
          </div>
        </Card>
      )}

      {merchant && (
        <Card style={{ marginTop: 16 }} title="商家信息">
          <Row gutter={16}>
            <Col span={12}>
              <Space>
                <Avatar src={merchant.logo} size={60} icon={<ShopOutlined />} />
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>{merchant.name}</div>
                  <div style={{ color: '#999', fontSize: 14 }}>
                    {merchant.rating && (
                      <span>
                        <StarOutlined style={{ color: '#faad14' }} />
                        {' '}{merchant.rating}分 | 
                      </span>
                    )}
                    {merchant.serviceCount}个服务 | 
                    {' '}{merchant.productCount}个商品
                  </div>
                </div>
              </Space>
            </Col>
            <Col span={12}>
              {merchant.phone && (
                <div style={{ marginBottom: 8 }}>
                  <PhoneOutlined /> {merchant.phone}
                </div>
              )}
              {merchant.address && (
                <div style={{ marginBottom: 8 }}>
                  <EnvironmentOutlined /> {merchant.address}
                </div>
              )}
              {merchant.description && (
                <div style={{ color: '#666', fontSize: 14 }}>
                  {merchant.description}
                </div>
              )}
            </Col>
          </Row>
        </Card>
      )}

      <Card style={{ marginTop: 16 }} title="用户评价">
        {reviews.length > 0 ? (
          <Timeline
            items={reviews.slice(0, 5).map((review) => ({
              key: review.id,
              color: 'blue',
              children: (
                <div>
                  <Space>
                    <Avatar>{review.userName?.[0] || 'U'}</Avatar>
                    <div>
                      <div>{review.userName}</div>
                      <Rate disabled defaultValue={review.rating / 20} style={{ fontSize: 12 }} />
                    </div>
                  </Space>
                  <div style={{ marginTop: 8, color: '#666' }}>{review.content}</div>
                  <div style={{ marginTop: 4, fontSize: 12, color: '#999' }}>
                    {dayjs(review.createTime).format('YYYY-MM-DD HH:mm')}
                  </div>
                </div>
              )
            }))}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0', color: '#999' }}>
            暂无评价
          </div>
        )}
      </Card>

      {relatedServices.length > 0 && (
        <Card style={{ marginTop: 16 }} title="相关服务">
          <Row gutter={16}>
            {relatedServices.map((s) => (
              <Col span={6} key={s.id}>
                <Card
                  hoverable
                  cover={
                    <Image
                      src={s.image || 'https://via.placeholder.com/200x200'}
                      height={200}
                      style={{ objectFit: 'cover' }}
                      fallback="https://via.placeholder.com/200x200"
                    />
                  }
                  onClick={() => navigate(`/user/services/${s.id}`)}
                >
                  <Card.Meta
                    title={
                      <div style={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.name}
                      </div>
                    }
                    description={
                      <div style={{ color: '#ff4d4f', fontWeight: 600, marginTop: 8 }}>
                        ¥{s.price}
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      <Modal
        title="预约服务"
        open={appointmentModalVisible}
        onOk={handleSubmitAppointment}
        onCancel={() => setAppointmentModalVisible(false)}
        width={500}
      >
        <Form form={appointmentForm} layout="vertical">
          <Form.Item
            name="petId"
            label="选择宠物"
            rules={[{ required: true, message: '请选择宠物' }]}
          >
            <Select placeholder="请选择宠物" allowClear>
              {pets.map((pet) => (
                <Select.Option key={pet.id} value={pet.id}>
                  {pet.name} ({pet.type === 'dog' ? '狗狗' : pet.type === 'cat' ? '猫咪' : pet.type})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="appointmentTime"
            label="预约时间"
            rules={[{ required: true, message: '请选择预约时间' }]}
          >
            <DatePicker
              showTime
              style={{ width: '100%' }}
              disabledDate={(current) => current && current < dayjs().startOf('day')}
              format="YYYY-MM-DD HH:mm"
            />
          </Form.Item>

          <Form.Item
            name="notes"
            label="备注"
          >
            <Input.TextArea
              rows={4}
              placeholder="请填写特殊需求或注意事项"
            />
          </Form.Item>

          <Card size="small" style={{ backgroundColor: '#f5f5f5' }}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="服务名称">{service.name}</Descriptions.Item>
              <Descriptions.Item label="服务价格">¥{service.price}</Descriptions.Item>
              <Descriptions.Item label="服务时长">{service.duration || '-'}分钟</Descriptions.Item>
            </Descriptions>
          </Card>
        </Form>
      </Modal>
    </div>
  )
}

export default ServiceDetail
