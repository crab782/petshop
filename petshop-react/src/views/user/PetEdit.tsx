import { useState, useEffect , useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, Button, Form, Input, Select, message, Spin, Upload, Image } from 'antd'
import { ArrowLeft, Upload as UploadIcon } from 'lucide-react'
import { getPetById, updatePet, addPet } from '../../api/user'
import type { Pet } from '../../api/user'

const { TextArea } = Input

const PetEdit: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = id !== 'add'
  const petId = isEdit ? Number(id) : NaN
  const hasValidId = isEdit ? Number.isFinite(petId) && petId > 0 : true
  
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()
  const [avatarUrl, setAvatarUrl] = useState('')

  const petTypes = [
    { label: '猫', value: 'cat' },
    { label: '狗', value: 'dog' },
    { label: '鸟', value: 'bird' },
    { label: '鱼', value: 'fish' },
    { label: '仓鼠', value: 'hamster' },
    { label: '其他', value: 'other' }
  ]

  const fetchPetDetailRef = useRef<any>(undefined)
  useEffect(() => {
    if (isEdit && hasValidId) {
      fetchPetDetailRef.current()
    } else if (isEdit) {
      setLoading(false)
    }
  }, [id, isEdit, hasValidId])

  const fetchPetDetail = async () => {
    if (!hasValidId) return
    setLoading(true)
    try {
      const response = await getPetById(petId)
      const pet = (response as any).data
      if (pet) {
        form.setFieldsValue({
          name: pet.name,
          type: pet.type,
          breed: pet.breed,
          age: pet.age,
          weight: pet.weight,
          birthday: pet.birthday,
          avatar: pet.avatar,
          description: pet.description
        })
        setAvatarUrl(pet.avatar || '')
      }
    } catch {
      message.error('获取宠物信息失败')
    } finally {
      setLoading(false)
    }
  }
  fetchPetDetailRef.current = fetchPetDetail

  const handleSubmit = async (values: any) => {
    setSubmitting(true)
    try {
      if (isEdit && hasValidId) {
        await updatePet(petId, values)
        message.success('更新成功')
      } else {
        await addPet(values)
        message.success('添加成功')
      }
      navigate('/user/pets')
    } catch {
      message.error(isEdit ? '更新失败' : '添加失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => {
    navigate('/user/pets')
  }

  const handleAvatarChange = (file: File) => {
    const url = URL.createObjectURL(file)
    setAvatarUrl(url)
    form.setFieldsValue({ avatar: url })
    return false
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 24 }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <Button icon={<ArrowLeft size={16} />} onClick={handleBack} />
            <h2 style={{ margin: 0, fontSize: 20 }}>{isEdit ? '编辑宠物' : '添加宠物'}</h2>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              type: 'dog',
              age: 0,
              weight: 0
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32 }}>
              <div style={{ position: 'relative' }}>
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt="宠物头像"
                    style={{ width: 128, height: 128, borderRadius: '50%', objectFit: 'cover', border: '4px solid #e8e8e8' }}
                  />
                ) : (
                  <div style={{ width: 128, height: 128, borderRadius: '50%', background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #d9d9d9' }}>
                    <span style={{ fontSize: 48 }}>🐾</span>
                  </div>
                )}
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={handleAvatarChange}
                >
                  <Button
                    type="primary"
                    icon={<UploadIcon size={16} />}
                    style={{ position: 'absolute', bottom: 0, right: 0, borderRadius: '50%', width: 40, height: 40 }}
                  />
                </Upload>
              </div>
              <p style={{ marginTop: 12, color: '#999', fontSize: 14 }}>点击上传头像</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
              <Form.Item
                name="name"
                label="宠物名称"
                rules={[{ required: true, message: '请输入宠物名称' }]}
              >
                <Input placeholder="请输入宠物名称" maxLength={50} />
              </Form.Item>

              <Form.Item
                name="type"
                label="宠物类型"
                rules={[{ required: true, message: '请选择宠物类型' }]}
              >
                <Select placeholder="请选择宠物类型">
                  {petTypes.map(type => (
                    <Select.Option key={type.value} value={type.value}>{type.label}</Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="breed"
                label="品种"
              >
                <Input placeholder="请输入品种" maxLength={50} />
              </Form.Item>

              <Form.Item
                name="age"
                label="年龄"
              >
                <Input type="number" placeholder="请输入年龄" min={0} />
              </Form.Item>

              <Form.Item
                name="weight"
                label="体重 (kg)"
              >
                <Input type="number" placeholder="请输入体重" step={0.1} min={0} />
              </Form.Item>

              <Form.Item
                name="birthday"
                label="生日"
              >
                <Input type="date" />
              </Form.Item>
            </div>

            <Form.Item
              name="description"
              label="描述"
            >
              <TextArea rows={4} placeholder="请输入宠物描述" maxLength={500} />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <Button onClick={handleBack}>取消</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {isEdit ? '保存' : '添加'}
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </div>
  )
}

export default PetEdit
