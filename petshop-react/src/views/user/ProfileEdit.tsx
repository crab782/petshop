import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Form, Input, message, Spin, Upload, Avatar } from 'antd'
import { Camera, Calendar, Phone, Mail, User } from 'lucide-react'
import { getUserInfo, updateUserInfo } from '../../api/auth'

interface UserProfile {
  id: number
  username: string
  nickname: string
  gender: number
  phone: string
  email: string
  avatar: string
  birthday: string
}

const ProfileEdit: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm()
  const [imageUrl, setImageUrl] = useState('')
  const [profile, setProfile] = useState<UserProfile | null>(null)

  const genderOptions = [
    { value: 0, label: '保密' },
    { value: 1, label: '男' },
    { value: 2, label: '女' }
  ]

  const fetchUserInfoRef = useRef<any>(undefined)
  useEffect(() => {
    fetchUserInfoRef.current()
  }, [])

  const fetchUserInfo = async () => {
    try {
      setLoading(true)
      const response = await getUserInfo()
      const userData = (response as any).data
      if (userData) {
        setProfile(userData)
        setImageUrl(userData.avatar || '')
        form.setFieldsValue({
          nickname: userData.nickname || userData.username,
          gender: userData.gender || 0,
          phone: userData.phone || '',
          email: userData.email || '',
          birthday: userData.birthday || '',
          avatar: userData.avatar || ''
        })
      }
    } catch {
      message.error('获取用户信息失败')
    } finally {
      setLoading(false)
    }
  }
  fetchUserInfoRef.current = fetchUserInfo

  const handleAvatarChange = (file: File) => {
    const url = URL.createObjectURL(file)
    setImageUrl(url)
    form.setFieldsValue({ avatar: url })
    return false
  }

  const handleSave = async (values: any) => {
    try {
      setSubmitting(true)
      await updateUserInfo({
        username: values.nickname,
        email: values.email,
        phone: values.phone,
        avatar: values.avatar
      })
      message.success('保存成功')
      navigate('/user/profile')
    } catch {
      message.error('保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate('/user/profile')
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 24 }}>编辑资料</h1>

      <Card style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>头像上传</h3>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 24 }}>
          <Avatar
            src={imageUrl}
            size={120}
            icon={!imageUrl && <User size={48} />}
            style={{ marginBottom: 16 }}
          />
          <Upload
            accept="image/*"
            showUploadList={false}
            beforeUpload={handleAvatarChange}
          >
            <Button icon={<Camera size={16} />}>选择图片</Button>
          </Upload>
          <p style={{ marginTop: 12, color: '#999', fontSize: 12 }}>支持 jpg、png 格式，建议尺寸 200x200 像素</p>
        </div>
      </Card>

      <Card>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>个人资料</h3>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={{
            gender: 0
          }}
        >
          <Form.Item
            name="nickname"
            label="昵称"
            rules={[
              { required: true, message: '请输入昵称' },
              { min: 2, max: 20, message: '昵称长度为 2-20 个字符' }
            ]}
          >
            <Input placeholder="请输入昵称" maxLength={20} />
          </Form.Item>

          <Form.Item
            name="gender"
            label="性别"
          >
            <div style={{ display: 'flex', gap: 12 }}>
              {genderOptions.map(item => (
                <Button
                  key={item.value}
                  type={form.getFieldValue('gender') === item.value ? 'primary' : 'default'}
                  onClick={() => form.setFieldsValue({ gender: item.value })}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </Form.Item>

          <Form.Item
            name="birthday"
            label="生日"
          >
            <Input
              type="date"
              prefix={<Calendar size={16} style={{ color: '#999' }} />}
            />
          </Form.Item>

          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
            ]}
          >
            <Input
              placeholder="请输入手机号"
              maxLength={11}
              prefix={<Phone size={16} style={{ color: '#999' }} />}
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入正确的邮箱格式' }
            ]}
          >
            <Input
              placeholder="请输入邮箱"
              maxLength={100}
              prefix={<Mail size={16} style={{ color: '#999' }} />}
            />
          </Form.Item>

          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <Button type="primary" htmlType="submit" loading={submitting}>保存</Button>
            <Button onClick={handleCancel}>取消</Button>
          </div>
        </Form>
      </Card>
    </div>
  )
}

export default ProfileEdit
