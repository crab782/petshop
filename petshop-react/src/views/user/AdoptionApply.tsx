import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Row, Col, Image, Tag, Button, Input, Select, Checkbox, Tabs, Skeleton } from 'antd'
import { Upload } from 'lucide-react'
import { submitApplication } from '../../api/user'

const { TabPane } = Tabs
const { TextArea } = Input

interface Pet {
  id: number
  userId: number
  name: string
  type: string
  breed: string
  age: number
  weight: number
  avatar: string
}

interface ApplicationForm {
  type: 'adopt' | 'foster'
  petId: number | null
  petName: string
  petAge: string
  petType: string
  petBreed: string
  health: string
  reason: string
  experience: string
  hasOtherPets: boolean
  hasChildren: boolean
  homeType: 'apartment' | 'house'
  hasYard: boolean
  familyAgreement: boolean
  agreeToVisit: boolean
  images: string[]
}

const AdoptionApply: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('form')

  const [pets] = useState<Pet[]>([])
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)
  const [form, setForm] = useState<ApplicationForm>({
    type: 'adopt',
    petId: null,
    petName: '',
    petAge: '',
    petType: '',
    petBreed: '',
    health: '',
    reason: '',
    experience: '',
    hasOtherPets: false,
    hasChildren: false,
    homeType: 'apartment',
    hasYard: false,
    familyAgreement: false,
    agreeToVisit: false,
    images: []
  })

  const guideContent = {
    title: '领养须知',
    requirements: [
      '年满18周岁，有稳定的收入',
      '家庭成员都同意领养宠物',
      '有固定的住所，最好是独门独户',
      '愿意为宠物提供良好的生活环境',
      '定期带宠物做体检和疫苗接种',
      '接受定期回访',
      '不随意弃养宠物'
    ],
    process: [
      '提交领养申请',
      '平台审核申请材料',
      '安排线下见面',
      '家访（部分情况）',
      '签订领养协议',
      '正式领养',
      '定期回访'
    ]
  }

  const applicationTypes = [
    { label: '正式领养', value: 'adopt' },
    { label: '临时寄养', value: 'foster' }
  ]

  const homeTypes = [
    { label: '公寓', value: 'apartment' },
    { label: '别墅/平房', value: 'house' }
  ]

  const handleSelectPet = (pet: Pet) => {
    setSelectedPet(pet)
    setForm(prev => ({
      ...prev,
      petId: pet.id,
      petName: pet.name,
      petAge: pet.age.toString(),
      petType: pet.type,
      petBreed: pet.breed
    }))
  }

  const handleImageUpload = () => {
    message.info('图片上传功能待实现')
  }

  const handleSubmit = async () => {
    if (!form.petId) {
      message.warning('请先选择宠物')
      return
    }
    if (!form.petName || !form.petAge) {
      message.warning('请填写宠物信息')
      return
    }
    if (!form.reason) {
      message.warning('请填写领养原因')
      return
    }
    if (!form.experience) {
      message.warning('请填写饲养经验')
      return
    }
    if (!form.familyAgreement) {
      message.warning('请确认家人同意')
      return
    }
    if (!form.agreeToVisit) {
      message.warning('请同意接受回访')
      return
    }

    setLoading(true)
    try {
      await submitApplication({
        petId: form.petId!,
        reason: form.reason,
        contactName: '用户',
        contactPhone: '13800138000'
      })
      message.success('申请提交成功！我们会尽快审核')
      navigate('/user/adoption/applications')
    } catch {
      message.error('申请提交失败')
    } finally {
      setLoading(false)
    }
  }

  const updateForm = <K extends keyof ApplicationForm>(key: K, value: ApplicationForm[K]) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>领养申请</h2>
          </div>

          <TabPane tab="领养须知" key="guide">
            <Card>
              <div style={{ padding: 32 }}>
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>领养条件</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {guideContent.requirements.map((item, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 12,
                          padding: 12,
                          background: '#f0fdf4',
                          borderRadius: 8
                        }}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            background: '#22c55e',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 600,
                            flexShrink: 0
                          }}
                        >
                          {index + 1}
                        </div>
                        <span style={{ color: '#374151' }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>领养流程</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {guideContent.process.map((item, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 12,
                          padding: 12,
                          background: '#eff6ff',
                          borderRadius: 8
                        }}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            background: '#3b82f6',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 600,
                            flexShrink: 0
                          }}
                        >
                          {index + 1}
                        </div>
                        <span style={{ color: '#374151' }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 16 }}>
                  <Button type="primary" size="large" onClick={() => setActiveTab('form')}>
                    我已了解，开始申请
                  </Button>
                </div>
              </div>
            </Card>
          </TabPane>

          <TabPane tab="填写申请" key="form">
            <Card>
              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 32 }}>
                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>申请类型</h3>
                  <div style={{ display: 'flex', gap: 16 }}>
                    {applicationTypes.map(type => (
                      <Button
                        key={type.value}
                        type={form.type === type.value ? 'primary' : 'default'}
                        onClick={() => updateForm('type', type.value as 'adopt' | 'foster')}
                      >
                        {type.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>选择宠物</h3>
                  <Row gutter={[16, 16]}>
                    {pets.map(pet => (
                      <Col key={pet.id} xs={12} sm={8} lg={6}>
                        <Card
                          hoverable
                          style={{
                            cursor: 'pointer',
                            border: selectedPet?.id === pet.id ? '2px solid #22c55e' : undefined,
                            transition: 'all 0.2s'
                          }}
                          onClick={() => handleSelectPet(pet)}
                        >
                          <div style={{ textAlign: 'center' }}>
                            {pet.avatar ? (
                              <img
                                src={pet.avatar}
                                alt="宠物头像"
                                style={{
                                  width: 80,
                                  height: 80,
                                  borderRadius: '50%',
                                  objectFit: 'cover',
                                  marginBottom: 12
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: 80,
                                  height: 80,
                                  borderRadius: '50%',
                                  background: '#e5e7eb',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  margin: '0 auto 12px',
                                  fontSize: 32
                                }}
                              >
                                {pet.type === 'cat' ? '🐱' : pet.type === 'dog' ? '🐶' : '🐾'}
                              </div>
                            )}
                            <p style={{ fontWeight: 500, margin: 0 }}>{pet.name}</p>
                            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{pet.breed}</p>
                          </div>
                        </Card>
                      </Col>
                    ))}
                    <Col xs={12} sm={8} lg={6}>
                      <Card
                        hoverable
                        style={{
                          cursor: 'pointer',
                          border: '1px dashed #d1d5db',
                          textAlign: 'center'
                        }}
                      >
                        <Upload size={32} style={{ color: '#9ca3af', marginBottom: 8 }} />
                        <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>选择其他宠物</p>
                      </Card>
                    </Col>
                  </Row>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>宠物信息</h3>
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>宠物名称</label>
                        <Input
                          value={form.petName}
                          onChange={e => updateForm('petName', e.target.value)}
                          placeholder="请输入宠物名称"
                          maxLength={50}
                        />
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>宠物年龄</label>
                        <Input
                          value={form.petAge}
                          onChange={e => updateForm('petAge', e.target.value)}
                          placeholder="请输入宠物年龄"
                          maxLength={10}
                        />
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>宠物类型</label>
                        <Input
                          value={form.petType}
                          onChange={e => updateForm('petType', e.target.value)}
                          placeholder="请输入宠物类型"
                          maxLength={20}
                        />
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>宠物品种</label>
                        <Input
                          value={form.petBreed}
                          onChange={e => updateForm('petBreed', e.target.value)}
                          placeholder="请输入宠物品种"
                          maxLength={50}
                        />
                      </div>
                    </Col>
                  </Row>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>健康状况</label>
                    <TextArea
                      value={form.health}
                      onChange={e => updateForm('health', e.target.value)}
                      placeholder="请描述宠物的健康状况"
                      maxLength={500}
                      rows={4}
                    />
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>个人情况</h3>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>领养原因</label>
                    <TextArea
                      value={form.reason}
                      onChange={e => updateForm('reason', e.target.value)}
                      placeholder="请说明您想领养的原因"
                      maxLength={1000}
                      rows={4}
                    />
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>饲养经验</label>
                    <TextArea
                      value={form.experience}
                      onChange={e => updateForm('experience', e.target.value)}
                      placeholder="请描述您的饲养经验"
                      maxLength={1000}
                      rows={4}
                    />
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>居住环境</h3>
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>是否有其他宠物</label>
                        <div style={{ display: 'flex', gap: 16 }}>
                          <Button
                            type={form.hasOtherPets ? 'primary' : 'default'}
                            onClick={() => updateForm('hasOtherPets', true)}
                          >
                            是
                          </Button>
                          <Button
                            type={!form.hasOtherPets ? 'primary' : 'default'}
                            onClick={() => updateForm('hasOtherPets', false)}
                          >
                            否
                          </Button>
                        </div>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>是否有小孩</label>
                        <div style={{ display: 'flex', gap: 16 }}>
                          <Button
                            type={form.hasChildren ? 'primary' : 'default'}
                            onClick={() => updateForm('hasChildren', true)}
                          >
                            是
                          </Button>
                          <Button
                            type={!form.hasChildren ? 'primary' : 'default'}
                            onClick={() => updateForm('hasChildren', false)}
                          >
                            否
                          </Button>
                        </div>
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>住房类型</label>
                        <Select
                          value={form.homeType}
                          onChange={val => updateForm('homeType', val as 'apartment' | 'house')}
                          style={{ width: '100%' }}
                          options={homeTypes}
                        />
                      </div>
                    </Col>
                    <Col xs={24} sm={12}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>是否有院子</label>
                        <div style={{ display: 'flex', gap: 16 }}>
                          <Button
                            type={form.hasYard ? 'primary' : 'default'}
                            onClick={() => updateForm('hasYard', true)}
                          >
                            是
                          </Button>
                          <Button
                            type={!form.hasYard ? 'primary' : 'default'}
                            onClick={() => updateForm('hasYard', false)}
                          >
                            否
                          </Button>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>上传照片</h3>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '100%',
                      height: 192,
                      border: '2px dashed #d1d5db',
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: '#f9fafb'
                    }}
                    onClick={handleImageUpload}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <Upload size={40} style={{ color: '#9ca3af', marginBottom: 12 }} />
                      <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>
                        <span style={{ fontWeight: 600 }}>点击上传</span> 或拖拽文件到此处
                      </p>
                      <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>
                        支持 JPG、PNG 格式，单张不超过 5MB
                      </p>
                    </div>
                  </div>
                  {form.images.length > 0 && (
                    <Row gutter={16} style={{ marginTop: 16 }}>
                      {form.images.map((img, index) => (
                        <Col key={index} span={6}>
                          <div style={{ position: 'relative' }}>
                            <img src={img} style={{ width: '100%', height: 96, objectFit: 'cover', borderRadius: 4 }} />
                            <button
                              style={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                width: 20,
                                height: 20,
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '50%',
                                fontSize: 12,
                                cursor: 'pointer'
                              }}
                              onClick={() => {
                                const newImages = [...form.images]
                                newImages.splice(index, 1)
                                updateForm('images', newImages)
                              }}
                            >
                              ×
                            </button>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  )}
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>同意条款</h3>
                  <div style={{ marginBottom: 8 }}>
                    <Checkbox
                      checked={form.familyAgreement}
                      onChange={e => updateForm('familyAgreement', e.target.checked)}
                    >
                      我已获得所有家庭成员的同意
                    </Checkbox>
                  </div>
                  <div>
                    <Checkbox
                      checked={form.agreeToVisit}
                      onChange={e => updateForm('agreeToVisit', e.target.checked)}
                    >
                      我同意接受定期回访
                    </Checkbox>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 16 }}>
                  <Button onClick={() => navigate(-1)}>取消</Button>
                  <Button type="primary" loading={loading} onClick={handleSubmit}>
                    提交申请
                  </Button>
                </div>
              </div>
            </Card>
          </TabPane>
        </Tabs>
      </div>
    </div>
  )
}

export default AdoptionApply
