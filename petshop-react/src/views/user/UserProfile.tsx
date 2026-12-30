import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, Card, Row, Col, Upload, Avatar, message, Modal, Descriptions, Statistic } from 'antd'
import type { UploadFile } from 'antd'
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  UploadOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  CalendarOutlined,
  FileTextOutlined,
  StarOutlined,
  EnvironmentOutlined,
  WalletOutlined,
  RightOutlined
} from '@ant-design/icons'
import { useUserStore } from '../../stores/useUserStore'
import { useAppStore } from '../../stores/useAppStore'
import { getUserInfo, updateUserInfo, type UpdateUserInfoData } from '../../api/auth'
import { getHomeStats } from '../../api/user'

const UserProfile: React.FC = () => {
  const navigate = useNavigate()
  const { userInfo, setUserInfo } = useUserStore()
  const { token } = useAppStore()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [statsLoading, setStatsLoading] = useState(false)
  const [stats, setStats] = useState({
    appointmentCount: 0,
    orderCount: 0,
    reviewCount: 0
  })
  const [fileList, setFileList] = useState<UploadFile[]>([])

  const loadUserInfoRef = useRef<any>(undefined)
  useEffect(() => {
    loadUserInfoRef.current()
    loadStatsRef.current()
  }, [])

  const loadUserInfo = async () => {
    try {
      const response = await getUserInfo()
      if ((response as any).code === 200 && (response as any).data) {
        const userData = (response as any).data
        setUserInfo(userData)
        form.setFieldsValue({
          username: userData.username,
          email: userData.email,
          phone: userData.phone
        })
        if (userData.avatar) {
          setFileList([{
            uid: '-1',
            name: 'avatar.png',
            status: 'done',
            url: userData.avatar
          }])
        }
      }
    } catch (error) {
      console.error('Failed to load user info:', error)
    }
  }
  loadUserInfoRef.current = loadUserInfo

  const loadStats = async () => {
    try {
      setStatsLoading(true)
      const response = await getHomeStats()
      if ((response as any).code === 200 && (response as any).data) {
        setStats({
          appointmentCount: (response as any).data.pendingAppointments || 0,
          orderCount: (response as any).data.petCount || 0,
          reviewCount: (response as any).data.reviewCount || 0
        })
      }
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setStatsLoading(false)
    }
  }
  const loadStatsRef = useRef(loadStats)
  loadStatsRef.current = loadStats

  const handleUpdate = async (values: UpdateUserInfoData) => {
    setLoading(true)
    try {
      const response = await updateUserInfo(values)
      if (response.code === 200) {
        message.success('更新成功')
        loadUserInfoRef.current()
      }
    } catch (error) {
      console.error('Failed to update user info:', error)
      message.error('更新失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarChange = ({ fileList: newFileList }: { fileList: UploadFile[] }) => {
    setFileList(newFileList)
  }

  const beforeUpload = (file: UploadFile) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
    if (!isJpgOrPng) {
      message.error('只能上传 JPG/PNG 格式的图片!')
    }
    const isLt2M = (file.size || 0) / 1024 / 1024 < 2
    if (!isLt2M) {
      message.error('图片大小不能超过 2MB!')
    }
    return isJpgOrPng && isLt2M
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Upload
                name="avatar"
                listType="picture-circle"
                fileList={fileList}
                onRemove={() => setFileList([])}
                beforeUpload={beforeUpload}
                onChange={handleAvatarChange}
                showUploadList={{ showPreviewIcon: true, showRemoveIcon: true }}
              >
                {fileList.length < 1 && (
                  <div>
                    <UploadOutlined />
                    <div style={{ marginTop: 8 }}>上传头像</div>
                  </div>
                )}
              </Upload>
              <div style={{ marginTop: 16, fontSize: 18, fontWeight: 600 }}>
                {userInfo?.username || '用户'}
              </div>
              <div style={{ marginTop: 8, color: '#999' }}>
                ID: {userInfo?.id}
              </div>
            </div>
          </Card>

          <Card style={{ marginTop: 16 }} title="快捷入口">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Button 
                icon={<CalendarOutlined />} 
                onClick={() => navigate('/user/appointments')}
                block
              >
                我的预约
              </Button>
              <Button 
                icon={<FileTextOutlined />} 
                onClick={() => navigate('/user/orders')}
                block
              >
                我的订单
              </Button>
              <Button 
                icon={<StarOutlined />} 
                onClick={() => navigate('/user/favorites')}
                block
              >
                我的收藏
              </Button>
              <Button 
                icon={<EnvironmentOutlined />} 
                onClick={() => navigate('/user/addresses')}
                block
              >
                地址管理
              </Button>
              <Button 
                icon={<WalletOutlined />} 
                onClick={() => navigate('/user/wallet')}
                block
              >
                我的钱包
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={16}>
          <Card 
            title="数据统计" 
            style={{ marginBottom: 16 }}
            loading={statsLoading}
          >
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="待服务预约"
                  value={stats.appointmentCount}
                  prefix={<CalendarOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="我的订单"
                  value={stats.orderCount}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="我的评价"
                  value={stats.reviewCount}
                  prefix={<StarOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Col>
            </Row>
          </Card>

          <Card 
            title="基本信息"
            extra={
              <Button type="link" onClick={() => navigate('/user/settings')}>
                <LockOutlined /> 修改密码
              </Button>
            }
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleUpdate}
              initialValues={{
                username: userInfo?.username,
                email: userInfo?.email,
                phone: userInfo?.phone
              }}
            >
              <Form.Item
                name="username"
                label="用户名"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="请输入用户名"
                  disabled={loading}
                />
              </Form.Item>

              <Form.Item
                name="email"
                label="邮箱"
                rules={[
                  { type: 'email', message: '请输入有效的邮箱地址' }
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="请输入邮箱"
                  disabled={loading}
                />
              </Form.Item>

              <Form.Item
                name="phone"
                label="手机号"
                rules={[
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }
                ]}
              >
                <Input
                  prefix={<PhoneOutlined />}
                  placeholder="请输入手机号"
                  disabled={loading}
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                >
                  保存修改
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <Card title="账户安全" style={{ marginTop: 16 }}>
            <Descriptions column={1}>
              <Descriptions.Item label="登录密码">
                <SafetyCertificateOutlined style={{ marginRight: 8 }} />
                已设置
                <Button
                  type="link"
                  onClick={() => navigate('/user/settings')}
                  style={{ marginLeft: 16 }}
                >
                  修改 <RightOutlined />
                </Button>
              </Descriptions.Item>
              <Descriptions.Item label="绑定手机">
                <PhoneOutlined style={{ marginRight: 8 }} />
                {userInfo?.phone || '未绑定'}
                <Button
                  type="link"
                  style={{ marginLeft: 16 }}
                >
                  {userInfo?.phone ? '修改' : '绑定'} <RightOutlined />
                </Button>
              </Descriptions.Item>
              <Descriptions.Item label="绑定邮箱">
                <MailOutlined style={{ marginRight: 8 }} />
                {userInfo?.email || '未绑定'}
                <Button
                  type="link"
                  style={{ marginLeft: 16 }}
                >
                  {userInfo?.email ? '修改' : '绑定'} <RightOutlined />
                </Button>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default UserProfile
