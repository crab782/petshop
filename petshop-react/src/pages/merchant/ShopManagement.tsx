import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  message,
  Upload,
  Image,
  Row,
  Col,
  Typography,
  Spin,
  Divider,
  Switch,
  TimePicker,
  Checkbox,
  ConfigProvider,
  Modal,
} from 'antd'
import {
  ShopOutlined,
  UploadOutlined,
  SaveOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'
import {
  getMerchantShopInfo,
  updateMerchantShopInfo,
  MerchantShopInfo,
  ShopBusinessHours,
  getMerchantShopStatus,
  updateMerchantShopStatus,
} from '../../api/merchant'
import type { UploadFile } from 'antd/es/upload/interface'
import dayjs from 'dayjs'

const { Title, Text } = Typography

const ShopManagement: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [shopInfo, setShopInfo] = useState<MerchantShopInfo | null>(null)
  const [shopStatus, setShopStatus] = useState({ isOpen: false, status: 'closed' as 'open' | 'closed' | 'paused' })
  const [logoFile, setLogoFile] = useState<UploadFile | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>('')

  const loadShopInfoRef = useRef<any>(undefined)
  useEffect(() => {
    loadShopInfoRef.current()
    loadShopStatusRef.current()
  }, [])

  const loadShopInfo = async () => {
    try {
      setLoading(true)
      const res = await getMerchantShopInfo()
      if ((res as any).code === 0 && (res as any).data) {
        setShopInfo((res as any).data)
        form.setFieldsValue({
          ...(res as any).data,
          businessHours: (res as any).data.businessHours ? {
            ...(res as any).data.businessHours,
            businessDays: (res as any).data.businessHours.businessDays || [],
          } : undefined,
        })
        if ((res as any).data.logo) {
          setLogoPreview((res as any).data.logo)
        }
      }
    } catch (error) {
      console.error('加载店铺信息失败:', error)
      message.error('加载店铺信息失败')
    } finally {
      setLoading(false)
    }
  }
  loadShopInfoRef.current = loadShopInfo

  const loadShopStatus = async () => {
    try {
      const res = await getMerchantShopStatus()
      if ((res as any).code === 0 && (res as any).data) {
        setShopStatus((res as any).data)
      }
    } catch (error) {
      console.error('加载店铺状态失败:', error)
    }
  }
  const loadShopStatusRef = useRef(loadShopStatus)
  loadShopStatusRef.current = loadShopStatus

  const handleLogoChange = ({ fileList }: { fileList: UploadFile[] }) => {
    if (fileList.length > 0) {
      const file = fileList[0]
      setLogoFile(file)
      if (file.originFileObj) {
        const reader = new FileReader()
        reader.onload = (e) => {
          setLogoPreview(e.target?.result as string)
        }
        reader.readAsDataURL(file.originFileObj)
      }
    } else {
      setLogoFile(null)
      setLogoPreview('')
    }
  }

  const handleToggleStatus = async () => {
    try {
      const newStatus = shopStatus.isOpen ? 'closed' : 'open'
      const res = await updateMerchantShopStatus({
        isOpen: !shopStatus.isOpen,
        status: newStatus,
      })
      if ((res as any).code === 0 && (res as any).data) {
        setShopStatus((res as any).data)
        message.success(shopStatus.isOpen ? '店铺已打烊' : '店铺已营业')
      }
    } catch (error) {
      console.error('切换店铺状态失败:', error)
      message.error('切换店铺状态失败')
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      setSaving(true)
      const submitData: Partial<MerchantShopInfo> = {
        ...values,
        businessHours: values.businessHours as ShopBusinessHours,
      }

      if (logoFile && logoFile.originFileObj) {
        const formData = new FormData()
        formData.append('logo', logoFile.originFileObj)
        submitData.logo = await new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onload = (e) => resolve(e.target?.result as string)
          reader.readAsDataURL(logoFile.originFileObj!)
        })
      }

      const res = await updateMerchantShopInfo(submitData)
      if ((res as any).code === 0 && (res as any).data) {
        message.success('保存成功')
        loadShopInfoRef.current()
      }
    } catch (error) {
      console.error('保存失败:', error)
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  return (
    <ConfigProvider
      theme={{
        components: {
          Form: {
            labelFontSize: 14,
          },
        },
      }}
    >
      <div style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2}>
            <ShopOutlined style={{ marginRight: 8 }} />
            店铺管理
          </Title>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Text strong>店铺状态:</Text>
            <Switch
              checked={shopStatus.isOpen}
              onChange={handleToggleStatus}
              checkedChildren={<CheckCircleOutlined />}
              unCheckedChildren={<CloseCircleOutlined />}
            />
            <Text type={shopStatus.isOpen ? 'success' : 'secondary'}>
              {shopStatus.isOpen ? '营业中' : '已打烊'}
            </Text>
          </div>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            businessHours: {
              businessDays: [1, 2, 3, 4, 5],
              startTime: '09:00',
              endTime: '18:00',
            },
          }}
        >
          <Card title="基本信息" style={{ marginBottom: 24 }}>
            <Row gutter={24}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="店铺名称"
                  name="name"
                  rules={[{ required: true, message: '请输入店铺名称' }]}
                >
                  <Input placeholder="请输入店铺名称" />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item label="联系人" name="contactPerson">
                  <Input placeholder="请输入联系人姓名" />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="联系电话"
                  name="phone"
                  rules={[
                    { required: true, message: '请输入联系电话' },
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                  ]}
                >
                  <Input placeholder="请输入联系电话" />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="联系邮箱"
                  name="email"
                  rules={[{ type: 'email', message: '请输入正确的邮箱' }]}
                >
                  <Input placeholder="请输入联系邮箱" />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item label="店铺地址" name="address">
                  <Input placeholder="请输入店铺地址" />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item label="店铺描述" name="description">
                  <Input.TextArea rows={4} placeholder="请输入店铺描述" />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item label="店铺 Logo">
                  <Upload
                    listType="picture-card"
                    fileList={logoFile ? [logoFile] : []}
                    onChange={handleLogoChange}
                    maxCount={1}
                    accept="image/*"
                    beforeUpload={() => false}
                  >
                    {logoFile ? null : (
                      <div>
                        <UploadOutlined />
                        <div style={{ marginTop: 8 }}>上传 Logo</div>
                      </div>
                    )}
                  </Upload>
                  {logoPreview && (
                    <Image
                      src={logoPreview}
                      alt="Logo 预览"
                      style={{ marginTop: 16, maxWidth: 200, maxHeight: 200 }}
                    />
                  )}
                </Form.Item>
              </Col>
            </Row>
          </Card>

          <Card title="营业时间" style={{ marginBottom: 24 }}>
            <Row gutter={24}>
              <Col xs={24} md={8}>
                <Form.Item
                  label="营业日期"
                  name={['businessHours', 'businessDays']}
                  rules={[{ required: true, message: '请选择营业日期' }]}
                >
                  <Checkbox.Group>
                    <Row>
                      <Col span={8}>
                        <Checkbox value={1}>周一</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value={2}>周二</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value={3}>周三</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value={4}>周四</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value={5}>周五</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value={6}>周六</Checkbox>
                      </Col>
                      <Col span={8}>
                        <Checkbox value={0}>周日</Checkbox>
                      </Col>
                    </Row>
                  </Checkbox.Group>
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item
                  label="开始时间"
                  name={['businessHours', 'startTime']}
                  rules={[{ required: true, message: '请选择开始时间' }]}
                >
                  <TimePicker format="HH:mm" style={{ width: '100%' }} />
                </Form.Item>
              </Col>

              <Col xs={24} md={8}>
                <Form.Item
                  label="结束时间"
                  name={['businessHours', 'endTime']}
                  rules={[{ required: true, message: '请选择结束时间' }]}
                >
                  <TimePicker format="HH:mm" style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={saving}
              size="large"
            >
              保存设置
            </Button>
          </Form.Item>
        </Form>
      </div>
    </ConfigProvider>
  )
}

export default ShopManagement
