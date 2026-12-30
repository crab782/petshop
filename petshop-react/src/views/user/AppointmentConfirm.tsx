import { useState, useEffect , useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Card, Button, Form, Input, Select, DatePicker, TimePicker, message, Spin, Divider, Radio } from 'antd'
import { ArrowLeft, Clock, Coins, User, Phone, MapPin, Calendar, CreditCard } from 'lucide-react'
import { getUserPets, getServiceById, getMerchantInfoById } from '../../api/user'
import type { Pet, Service, MerchantInfo } from '../../api/user'
import dayjs from 'dayjs'

const AppointmentConfirm: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()
  
  const [service, setService] = useState<Service | null>(null)
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null)
  const [pets, setPets] = useState<Pet[]>([])
  
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('')
  const [notes, setNotes] = useState('')

  const fetchPetsRef = useRef<any>(undefined)
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search)
    const serviceId = queryParams.get('serviceId')
    const merchantId = queryParams.get('merchantId')
    
    if (serviceId) {
      fetchServiceInfo(Number(serviceId))
    }
    if (merchantId) {
      fetchMerchantInfo(Number(merchantId))
    }
    fetchPetsRef.current()
  }, [location.search])

  const fetchServiceInfo = async (serviceId: number) => {
    try {
      const response = await getServiceById(serviceId)
      setService((response as any).data || null)
    } catch {
      message.error('获取服务信息失败')
    }
  }

  const fetchMerchantInfo = async (merchantId: number) => {
    try {
      const response = await getMerchantInfoById(merchantId)
      setMerchant((response as any).data || null)
    } catch {
      message.error('获取商家信息失败')
    }
  }

  const fetchPets = async () => {
    try {
      const response = await getUserPets()
      setPets((response as any).data || [])
      if (pets.length > 0) {
        form.setFieldsValue({ petId: pets[0].id })
      }
    } catch {
      message.error('获取宠物列表失败')
    }
  }
  fetchPetsRef.current = fetchPets

  const handleSubmit = async (values: any) => {
    if (!service || !selectedDate || !selectedTimeSlot) {
      message.warning('请选择预约日期和时间')
      return
    }

    setSubmitting(true)
    try {
      const appointmentData = {
        serviceId: service.id,
        petId: values.petId,
        appointmentTime: `${selectedDate} ${selectedTimeSlot}`,
        notes: values.notes,
        merchantId: merchant?.id
      }

      const response = await fetch('/api/user/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData)
      })

      const data = await response.json()
      
      if (data.code === 200) {
        message.success('预约创建成功')
        navigate('/user/appointments')
      } else {
        message.error(data.message || '预约失败')
      }
    } catch {
      message.error('预约失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate(-1)
  }

  const formatDuration = (minutes?: number) => {
    if (!minutes) return '60 分钟'
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
    }
    return `${minutes}分钟`
  }

  if (loading || (!service && !merchant)) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!service) {
    return (
      <div style={{ padding: 24 }}>
        <Card>
          <div style={{ textAlign: 'center', padding: 60 }}>
            <p style={{ color: '#999' }}>服务信息不存在</p>
            <Button type="primary" onClick={() => navigate('/user/services')}>
              返回服务列表
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00'
  ]

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <Button
        type="link"
        icon={<ArrowLeft size={16} />}
        onClick={handleCancel}
        style={{ marginBottom: 16 }}
      >
        返回
      </Button>

      <Card title="确认预约" style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>服务信息</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            <div>
              <span style={{ color: '#999', fontSize: 14 }}>服务名称</span>
              <div style={{ fontWeight: 500 }}>{service.name}</div>
            </div>
            <div>
              <span style={{ color: '#999', fontSize: 14 }}>服务价格</span>
              <div style={{ fontWeight: 600, color: '#f5222d', fontSize: 18 }}>¥{service.price}</div>
            </div>
            <div>
              <span style={{ color: '#999', fontSize: 14 }}>服务时长</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={14} />
                {formatDuration(service.duration)}
              </div>
            </div>
            <div>
              <span style={{ color: '#999', fontSize: 14 }}>服务描述</span>
              <div style={{ color: '#666' }}>{service.description || '暂无描述'}</div>
            </div>
          </div>
        </div>

        {merchant && (
          <>
            <Divider />
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>商家信息</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                <div>
                  <span style={{ color: '#999', fontSize: 14 }}>商家名称</span>
                  <div style={{ fontWeight: 500 }}>{merchant.name}</div>
                </div>
                {merchant.phone && (
                  <div>
                    <span style={{ color: '#999', fontSize: 14 }}>联系电话</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Phone size={14} />
                      {merchant.phone}
                    </div>
                  </div>
                )}
                {merchant.address && (
                  <div>
                    <span style={{ color: '#999', fontSize: 14 }}>商家地址</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={14} />
                      {merchant.address}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        <Divider />

        <div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>预约信息</h3>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            <Form.Item
              name="petId"
              label="选择宠物"
              rules={[{ required: true, message: '请选择预约宠物' }]}
            >
              <Select placeholder="请选择预约宠物">
                {pets.map(pet => (
                  <Select.Option key={pet.id} value={pet.id}>
                    {pet.name} - {pet.type} {pet.breed && `/ ${pet.breed}`}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 16 }}>
              <Form.Item
                label="预约日期"
                required
              >
                <DatePicker
                  value={selectedDate ? dayjs(selectedDate) : null}
                  onChange={(date) => setSelectedDate(date ? date.format('YYYY-MM-DD') : '')}
                  disabledDate={(current) => current && current < dayjs().startOf('day')}
                  style={{ width: '100%' }}
                />
              </Form.Item>

              <Form.Item
                label="预约时间"
                required
              >
                <Radio.Group
                  value={selectedTimeSlot}
                  onChange={(e) => setSelectedTimeSlot(e.target.value)}
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
                >
                  {timeSlots.map(slot => (
                    <Radio.Button key={slot} value={slot}>
                      {slot}
                    </Radio.Button>
                  ))}
                </Radio.Group>
              </Form.Item>
            </div>

            <Form.Item
              name="notes"
              label="备注信息"
            >
              <Input.TextArea
                rows={3}
                placeholder="如有特殊要求，请在此说明（如宠物性格、注意事项等）..."
                maxLength={200}
              />
            </Form.Item>

            <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, marginBottom: 24 }}>
              <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>费用说明</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#666' }}>合计费用：</span>
                <span style={{ fontSize: 24, fontWeight: 'bold', color: '#f5222d' }}>¥{service.price}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <Button onClick={handleCancel}>取消</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                disabled={pets.length === 0 || !selectedDate || !selectedTimeSlot}
              >
                提交预约
              </Button>
            </div>
          </Form>
        </div>
      </Card>
    </div>
  )
}

export default AppointmentConfirm
