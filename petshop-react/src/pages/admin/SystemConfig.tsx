import { useRef } from 'react'
import React, { useEffect, useState } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  message,
  Typography,
  Row,
  Col,
  Switch,
  InputNumber,
  Divider,
  Upload,
  Image,
  Modal,
  Tabs,
  List,
  Tag,
  Select,
} from 'antd'
import {
  SaveOutlined,
  ReloadOutlined,
  UploadOutlined,
  DeleteOutlined,
  PlusOutlined,
  EditOutlined,
} from '@ant-design/icons'
import type { UploadFile } from 'antd/es/upload/interface'
import { getSystemConfig, updateSystemConfig, SystemConfig as SystemConfigType } from '../../api/admin'

const { Title, Text } = Typography
const { TextArea } = Input

interface ConfigItem {
  id: number
  key: string
  value: string
  description: string
  type: string
}

const SystemConfig: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const [systemConfig, setSystemConfig] = useState<SystemConfigType | null>(null)
  const [logoFileList, setLogoFileList] = useState<UploadFile[]>([])
  const [activeTab, setActiveTab] = useState('basic')
  const [configItems, setConfigItems] = useState<ConfigItem[]>([])
  const [isConfigModalVisible, setIsConfigModalVisible] = useState(false)
  const [currentConfigItem, setCurrentConfigItem] = useState<ConfigItem | null>(null)
  const [configForm] = Form.useForm()

  const fetchSystemConfigRef = useRef<any>(undefined)
  useEffect(() => {
    fetchSystemConfigRef.current()
    fetchConfigItemsRef.current()
  }, [])

  const fetchSystemConfig = async () => {
    try {
      setLoading(true)
      const res = await getSystemConfig()
      setSystemConfig((res as any).data)
      form.setFieldsValue((res as any).data)
      if ((res as any).data.websiteLogo) {
        setLogoFileList([
          {
            uid: '-1',
            name: 'logo.png',
            status: 'done',
            url: (res as any).data.websiteLogo,
          },
        ])
      }
    } catch (error) {
      message.error('获取系统配置失败')
    } finally {
      setLoading(false)
    }
  }
  fetchSystemConfigRef.current = fetchSystemConfig

  const fetchConfigItems = async () => {
    const mockItems: ConfigItem[] = [
      { id: 1, key: 'max_upload_size', value: '10', description: '最大上传文件大小 (MB)', type: 'number' },
      { id: 2, key: 'enable_sms', value: 'true', description: '启用短信验证', type: 'boolean' },
      { id: 3, key: 'sms_provider', value: 'aliyun', description: '短信服务商', type: 'string' },
      { id: 4, key: 'email_from', value: 'noreply@petshop.com', description: '邮件发件人', type: 'string' },
      { id: 5, key: 'enable_email', value: 'true', description: '启用邮件通知', type: 'boolean' },
    ]
    setConfigItems(mockItems)
  }
  const fetchConfigItemsRef = useRef(fetchConfigItems)
  fetchConfigItemsRef.current = fetchConfigItems

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      await updateSystemConfig(values)
      message.success('保存成功')
      fetchSystemConfigRef.current()
    } catch (error) {
      console.error('验证失败:', error)
    }
  }

  const handleReset = () => {
    if (systemConfig) {
      form.setFieldsValue(systemConfig)
    }
  }

  const handleLogoChange = ({ fileList }: { fileList: UploadFile[] }) => {
    setLogoFileList(fileList)
  }

  const handleAddConfig = () => {
    setCurrentConfigItem(null)
    configForm.resetFields()
    setIsConfigModalVisible(true)
  }

  const handleEditConfig = (item: ConfigItem) => {
    setCurrentConfigItem(item)
    configForm.setFieldsValue(item)
    setIsConfigModalVisible(true)
  }

  const handleDeleteConfig = async (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除此配置项吗？',
      onOk: () => {
        setConfigItems(configItems.filter((item) => item.id !== id))
        message.success('删除成功')
      },
    })
  }

  const handleConfigSubmit = async () => {
    try {
      const values = await configForm.validateFields()
      if (currentConfigItem) {
        setConfigItems(configItems.map((item) => (item.id === currentConfigItem.id ? { ...item, ...values } : item)))
        message.success('更新成功')
      } else {
        setConfigItems(prev => ([...prev, { ...values, id: Date.now() }]))
        message.success('添加成功')
      }
      setIsConfigModalVisible(false)
      configForm.resetFields()
    } catch (error) {
      console.error('验证失败:', error)
    }
  }

  const uploadProps = {
    name: 'file',
    listType: 'picture-card' as const,
    fileList: logoFileList,
    onChange: handleLogoChange,
    beforeUpload: (file: File) => {
      const isImage = file.type.startsWith('image/')
      if (!isImage) {
        message.error('只能上传图片文件！')
      }
      const isLt2M = file.size / 1024 / 1024 < 2
      if (!isLt2M) {
        message.error('图片大小不能超过 2MB！')
      }
      return isImage && isLt2M
    },
    maxCount: 1,
  }

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>系统配置</Title>
        <Text type="secondary">管理平台系统参数和配置</Text>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <Tabs.TabPane tab="基础配置" key="basic">
          <Card>
            <Form form={form} layout="vertical">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="websiteName"
                    label="网站名称"
                    rules={[{ required: true, message: '请输入网站名称' }]}
                  >
                    <Input placeholder="请输入网站名称" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="websiteLogo" label="网站 Logo">
                    <Upload {...uploadProps} action="/api/upload">
                      {logoFileList.length < 1 && (
                        <div>
                          <UploadOutlined />
                          <div style={{ marginTop: 8 }}>上传 Logo</div>
                        </div>
                      )}
                    </Upload>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="contactPhone" label="联系电话">
                    <Input placeholder="请输入联系电话" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="contactEmail" label="联系邮箱" rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}>
                    <Input placeholder="请输入联系邮箱" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item name="copyright" label="版权信息">
                    <TextArea rows={2} placeholder="请输入版权信息" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider orientation="left">预约配置</Divider>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="appointmentOpenTime" label="预约开放时间">
                    <Input placeholder="例如：09:00" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="minAdvanceHours" label="最小提前预约时间 (小时)">
                    <InputNumber style={{ width: '100%' }} min={0} />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="maxAdvanceDays" label="最大提前预约天数">
                    <InputNumber style={{ width: '100%' }} min={1} />
                  </Form.Item>
                </Col>
              </Row>

              <Divider orientation="left">评价配置</Divider>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="enableReview" label="启用评价功能" valuePropName="checked">
                    <Switch />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="reviewCharLimit" label="评价字数限制">
                    <InputNumber style={{ width: '100%' }} min={10} max={1000} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item>
                <Space>
                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    onClick={handleSave}
                    loading={loading}
                  >
                    保存配置
                  </Button>
                  <Button icon={<ReloadOutlined />} onClick={handleReset}>
                    重置
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Tabs.TabPane>

        <Tabs.TabPane tab="高级配置" key="advanced">
          <Card
            title="配置项列表"
            extra={
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAddConfig}>
                添加配置
              </Button>
            }
          >
            <List
              grid={{ gutter: 16, column: 1 }}
              dataSource={configItems}
              renderItem={(item) => (
                <List.Item>
                  <Card size="small">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <Text strong>{item.key}</Text>
                        <div style={{ marginTop: 4 }}>
                          <Text type="secondary">{item.description}</Text>
                        </div>
                        <div style={{ marginTop: 4 }}>
                          <Text code>{item.value}</Text>
                          <Tag style={{ marginLeft: 8 }}>{item.type}</Tag>
                        </div>
                      </div>
                      <Space>
                        <Button
                          type="link"
                          icon={<EditOutlined />}
                          onClick={() => handleEditConfig(item)}
                        >
                          编辑
                        </Button>
                        <Button
                          type="link"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleDeleteConfig(item.id)}
                        >
                          删除
                        </Button>
                      </Space>
                    </div>
                  </Card>
                </List.Item>
              )}
            />
          </Card>
        </Tabs.TabPane>

        <Tabs.TabPane tab="支付配置" key="payment">
          <Card>
            <Form layout="vertical">
              <Title level={5}>微信支付配置</Title>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="AppID">
                    <Input placeholder="请输入微信支付 AppID" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="MchID">
                    <Input placeholder="请输入商户号" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item label="API Key">
                    <Input.Password placeholder="请输入 API Key" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider />

              <Title level={5}>支付宝配置</Title>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="AppID">
                    <Input placeholder="请输入支付宝 AppID" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="应用私钥">
                    <Input.Password placeholder="请输入应用私钥" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item label="支付宝公钥">
                    <Input.Password placeholder="请输入支付宝公钥" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item>
                <Button type="primary" icon={<SaveOutlined />}>
                  保存支付配置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Tabs.TabPane>

        <Tabs.TabPane tab="消息配置" key="message">
          <Card>
            <Form layout="vertical">
              <Title level={5}>短信配置</Title>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="服务商">
                    <Select defaultValue="aliyun">
                      <Select.Option value="aliyun">阿里云</Select.Option>
                      <Select.Option value="tencent">腾讯云</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Access Key">
                    <Input placeholder="请输入 Access Key" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Access Secret">
                    <Input.Password placeholder="请输入 Access Secret" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="签名">
                    <Input placeholder="请输入短信签名" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider />

              <Title level={5}>邮件配置</Title>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="SMTP 服务器">
                    <Input placeholder="请输入 SMTP 服务器" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="端口">
                    <Input placeholder="请输入端口" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="发件人邮箱">
                    <Input placeholder="请输入发件人邮箱" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="授权码">
                    <Input.Password placeholder="请输入授权码" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item>
                <Button type="primary" icon={<SaveOutlined />}>
                  保存消息配置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Tabs.TabPane>
      </Tabs>

      <Modal
        title={currentConfigItem ? '编辑配置项' : '添加配置项'}
        open={isConfigModalVisible}
        onOk={handleConfigSubmit}
        onCancel={() => setIsConfigModalVisible(false)}
        width={600}
        destroyOnClose
      >
        <Form form={configForm} layout="vertical">
          <Form.Item
            name="key"
            label="配置键"
            rules={[{ required: true, message: '请输入配置键' }]}
          >
            <Input placeholder="例如：max_upload_size" />
          </Form.Item>
          <Form.Item
            name="value"
            label="配置值"
            rules={[{ required: true, message: '请输入配置值' }]}
          >
            <Input placeholder="请输入配置值" />
          </Form.Item>
          <Form.Item
            name="description"
            label="描述"
            rules={[{ required: true, message: '请输入描述' }]}
          >
            <TextArea rows={3} placeholder="请输入配置项描述" />
          </Form.Item>
          <Form.Item
            name="type"
            label="类型"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Select placeholder="请选择类型">
              <Select.Option value="string">字符串</Select.Option>
              <Select.Option value="number">数字</Select.Option>
              <Select.Option value="boolean">布尔值</Select.Option>
              <Select.Option value="json">JSON</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default SystemConfig
