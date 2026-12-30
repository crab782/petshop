import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  message,
  Typography,
  ConfigProvider,
  Spin,
  Switch,
  Checkbox,
  Row,
  Col,
  Divider,
  Modal,
} from 'antd'
import {
  SettingOutlined,
  SaveOutlined,
  LockOutlined,
  PhoneOutlined,
  MailOutlined,
  BellOutlined,
} from '@ant-design/icons'
import {
  getMerchantSettings,
  updateMerchantSettings,
  changePassword,
  bindPhone,
  bindEmail,
  sendVerifyCode,
} from '../../api/merchant'
import type { MerchantSettings as MerchantSettingsType } from '../../api/merchant'
import { useMerchantStore } from '../../stores/useMerchantStore'

const { Title } = Typography

const MerchantSettings: React.FC = () => {
  const [form] = Form.useForm()
  const [passwordForm] = Form.useForm()
  const [phoneForm] = Form.useForm()
  const [emailForm] = Form.useForm()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<MerchantSettingsType | null>(null)
  const { merchantInfo } = useMerchantStore()

  const [phoneVerifySent, setPhoneVerifySent] = useState(false)
  const [phoneCountdown, setPhoneCountdown] = useState(0)
  const [emailVerifySent, setEmailVerifySent] = useState(false)
  const [emailCountdown, setEmailCountdown] = useState(0)

  const loadSettingsRef = useRef<any>(undefined)
  useEffect(() => {
    loadSettingsRef.current()
  }, [])

  useEffect(() => {
    if (phoneCountdown > 0) {
      const timer = setTimeout(() => setPhoneCountdown(phoneCountdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [phoneCountdown])

  useEffect(() => {
    if (emailCountdown > 0) {
      const timer = setTimeout(() => setEmailCountdown(emailCountdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [emailCountdown])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const res = await getMerchantSettings()
      if ((res as any).code === 0 && (res as any).data) {
        setSettings((res as any).data)
        form.setFieldsValue((res as any).data)
      }
    } catch (error) {
      console.error('加载设置失败:', error)
    } finally {
      setLoading(false)
    }
  }
  loadSettingsRef.current = loadSettings

  const handleSaveSettings = async (values: any) => {
    try {
      setSaving(true)
      const res = await updateMerchantSettings(values)
      if ((res as any).code === 0 && (res as any).data) {
        message.success('保存成功')
        setSettings((res as any).data)
      }
    } catch (error) {
      console.error('保存失败:', error)
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (values: any) => {
    try {
      const res = await changePassword(values)
      if (res.code === 0) {
        message.success('密码修改成功')
        passwordForm.resetFields()
        Modal.success({
          title: '密码修改成功',
          content: '请重新登录',
          onOk: () => {
            localStorage.removeItem('token')
            window.location.href = '/login'
          },
        })
      }
    } catch (error) {
      console.error('修改密码失败:', error)
      message.error('修改密码失败')
    }
  }

  const handleSendPhoneCode = async () => {
    const phone = phoneForm.getFieldValue('phone')
    if (!phone) {
      message.error('请输入手机号')
      return
    }

    try {
      const res = await sendVerifyCode('phone', phone)
      if (res.code === 0) {
        message.success('验证码已发送')
        setPhoneVerifySent(true)
        setPhoneCountdown(60)
      }
    } catch (error) {
      console.error('发送验证码失败:', error)
      message.error('发送验证码失败')
    }
  }

  const handleBindPhone = async (values: any) => {
    try {
      const res = await bindPhone(values)
      if (res.code === 0) {
        message.success('手机号绑定成功')
        phoneForm.resetFields()
        setPhoneVerifySent(false)
      }
    } catch (error) {
      console.error('绑定手机号失败:', error)
      message.error('绑定手机号失败')
    }
  }

  const handleSendEmailCode = async () => {
    const email = emailForm.getFieldValue('email')
    if (!email) {
      message.error('请输入邮箱')
      return
    }

    try {
      const res = await sendVerifyCode('email', email)
      if (res.code === 0) {
        message.success('验证码已发送')
        setEmailVerifySent(true)
        setEmailCountdown(60)
      }
    } catch (error) {
      console.error('发送验证码失败:', error)
      message.error('发送验证码失败')
    }
  }

  const handleBindEmail = async (values: any) => {
    try {
      const res = await bindEmail(values)
      if (res.code === 0) {
        message.success('邮箱绑定成功')
        emailForm.resetFields()
        setEmailVerifySent(false)
      }
    } catch (error) {
      console.error('绑定邮箱失败:', error)
      message.error('绑定邮箱失败')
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
        <Title level={2} style={{ marginBottom: 24 }}>
          <SettingOutlined style={{ marginRight: 8 }} />
          商家设置
        </Title>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            {/* 营业设置 */}
            <Card
              title="营业设置"
              style={{ marginBottom: 24 }}
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSaveSettings}
                initialValues={settings || {}}
              >
                <Form.Item
                  label="是否营业"
                  name="isOpen"
                  valuePropName="checked"
                >
                  <Switch checkedChildren="营业中" unCheckedChildren="已打烊" />
                </Form.Item>

                <Divider />

                <Form.Item
                  label="营业日期"
                  name="businessDays"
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

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="开始时间"
                      name="startTime"
                      rules={[{ required: true, message: '请选择开始时间' }]}
                    >
                      <Input type="time" />
                    </Form.Item>
                  </Col>

                  <Col span={12}>
                    <Form.Item
                      label="结束时间"
                      name="endTime"
                      rules={[{ required: true, message: '请选择结束时间' }]}
                    >
                      <Input type="time" />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  label="最大预约数"
                  name="maxAppointments"
                  rules={[{ required: true, message: '请输入最大预约数' }]}
                >
                  <Input type="number" min={1} placeholder="每天最大接待预约数" />
                </Form.Item>

                <Form.Item
                  label="提前预约时间 (小时)"
                  name="advanceBookingHours"
                  rules={[{ required: true, message: '请输入提前预约时间' }]}
                >
                  <Input type="number" min={0} placeholder="需提前多少小时预约" />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    loading={saving}
                  >
                    保存设置
                  </Button>
                </Form.Item>
              </Form>
            </Card>

            {/* 通知设置 */}
            <Card title="通知设置">
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSaveSettings}
                initialValues={settings?.notificationSettings || {}}
              >
                <Form.Item label="通知类型" name="notificationSettings">
                  <Checkbox.Group>
                    <Row>
                      <Col>
                        <Checkbox value="appointmentReminder" defaultChecked>
                          <BellOutlined /> 预约提醒
                        </Checkbox>
                      </Col>
                      <Col>
                        <Checkbox value="orderReminder" defaultChecked>
                          <BellOutlined /> 订单提醒
                        </Checkbox>
                      </Col>
                      <Col>
                        <Checkbox value="reviewReminder" defaultChecked>
                          <BellOutlined /> 评价提醒
                        </Checkbox>
                      </Col>
                    </Row>
                  </Checkbox.Group>
                </Form.Item>

                <Divider />

                <Form.Item label="通知方式" name="notificationSettings">
                  <Checkbox.Group>
                    <Row>
                      <Col span={12}>
                        <Checkbox value="notifyViaSms">
                          <PhoneOutlined /> 短信通知
                        </Checkbox>
                      </Col>
                      <Col span={12}>
                        <Checkbox value="notifyViaEmail">
                          <MailOutlined /> 邮件通知
                        </Checkbox>
                      </Col>
                    </Row>
                  </Checkbox.Group>
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    loading={saving}
                  >
                    保存通知设置
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            {/* 修改密码 */}
            <Card
              title={<><LockOutlined /> 修改密码</>}
              style={{ marginBottom: 24 }}
            >
              <Form
                form={passwordForm}
                layout="vertical"
                onFinish={handleChangePassword}
              >
                <Form.Item
                  label="当前密码"
                  name="oldPassword"
                  rules={[{ required: true, message: '请输入当前密码' }]}
                >
                  <Input.Password placeholder="请输入当前密码" />
                </Form.Item>

                <Form.Item
                  label="新密码"
                  name="newPassword"
                  rules={[
                    { required: true, message: '请输入新密码' },
                    { min: 6, message: '密码长度至少 6 位' },
                  ]}
                >
                  <Input.Password placeholder="请输入新密码" />
                </Form.Item>

                <Form.Item
                  label="确认新密码"
                  name="confirmPassword"
                  dependencies={['newPassword']}
                  rules={[
                    { required: true, message: '请确认新密码' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('newPassword') === value) {
                          return Promise.resolve()
                        }
                        return Promise.reject(new Error('两次输入的密码不一致'))
                      },
                    }),
                  ]}
                >
                  <Input.Password placeholder="请确认新密码" />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<LockOutlined />}
                  >
                    修改密码
                  </Button>
                </Form.Item>
              </Form>
            </Card>

            {/* 绑定手机号 */}
            <Card
              title={<><PhoneOutlined /> 绑定手机号</>}
              style={{ marginBottom: 24 }}
            >
              <Form
                form={phoneForm}
                layout="vertical"
                onFinish={handleBindPhone}
              >
                <Form.Item
                  label="手机号"
                  name="phone"
                  rules={[
                    { required: true, message: '请输入手机号' },
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                  ]}
                >
                  <Input placeholder="请输入手机号" disabled={phoneVerifySent} />
                </Form.Item>

                <Form.Item
                  label="验证码"
                  name="verifyCode"
                  rules={[{ required: true, message: '请输入验证码' }]}
                >
                  <Input
                    placeholder="请输入验证码"
                    addonAfter={
                      <Button
                        type="link"
                        onClick={handleSendPhoneCode}
                        disabled={phoneVerifySent && phoneCountdown > 0}
                      >
                        {phoneCountdown > 0 ? `${phoneCountdown}秒后重发` : '获取验证码'}
                      </Button>
                    }
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<PhoneOutlined />}
                  >
                    绑定手机号
                  </Button>
                </Form.Item>
              </Form>
            </Card>

            {/* 绑定邮箱 */}
            <Card title={<><MailOutlined /> 绑定邮箱</>}>
              <Form
                form={emailForm}
                layout="vertical"
                onFinish={handleBindEmail}
              >
                <Form.Item
                  label="邮箱"
                  name="email"
                  rules={[
                    { required: true, message: '请输入邮箱' },
                    { type: 'email', message: '请输入正确的邮箱' },
                  ]}
                >
                  <Input placeholder="请输入邮箱" disabled={emailVerifySent} />
                </Form.Item>

                <Form.Item
                  label="验证码"
                  name="verifyCode"
                  rules={[{ required: true, message: '请输入验证码' }]}
                >
                  <Input
                    placeholder="请输入验证码"
                    addonAfter={
                      <Button
                        type="link"
                        onClick={handleSendEmailCode}
                        disabled={emailVerifySent && emailCountdown > 0}
                      >
                        {emailCountdown > 0 ? `${emailCountdown}秒后重发` : '获取验证码'}
                      </Button>
                    }
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<MailOutlined />}
                  >
                    绑定邮箱
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>
        </Row>
      </div>
    </ConfigProvider>
  )
}

export default MerchantSettings
