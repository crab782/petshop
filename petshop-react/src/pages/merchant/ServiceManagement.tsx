import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  message,
  Typography,
  Tag,
  Image,
  ConfigProvider,
  Popconfirm,
  Drawer,
  Row,
  Col,
} from 'antd'
import {
  ToolOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons'
import {
  getMerchantServices,
  addService,
  updateService,
  deleteService,
  getServiceById,
  MerchantService,
  getServiceCategories,
  ServiceCategory,
} from '../../api/merchant'
import type { ColumnsType } from 'antd/es/table'
import { usePagination } from '../../hooks/usePagination'

const { Title } = Typography
const { TextArea } = Input

const ServiceManagement: React.FC = () => {
  const [form] = Form.useForm()
  const [modalVisible, setModalVisible] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [editingService, setEditingService] = useState<MerchantService | null>(null)
  const [viewingService, setViewingService] = useState<MerchantService | null>(null)
  const [services, setServices] = useState<MerchantService[]>([])
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<ServiceCategory[]>([])
  const [categoryTree, setCategoryTree] = useState<{ label: string; value: number; children?: any[] }[]>([])

  const pagination = usePagination(1, 10)

  const loadServicesRef = useRef<any>(undefined)
  useEffect(() => {
    loadServicesRef.current()
    loadCategoriesRef.current()
  }, [])

  const loadServices = async () => {
    try {
      setLoading(true)
      const res = await getMerchantServices()
      if ((res as any).code === 0 && (res as any).data) {
        setServices((res as any).data)
        pagination.setTotal((res as any).data.length)
      }
    } catch (error) {
      console.error('加载服务列表失败:', error)
      message.error('加载服务列表失败')
    } finally {
      setLoading(false)
    }
  }
  loadServicesRef.current = loadServices

  const loadCategories = async () => {
    try {
      const res = await getServiceCategories()
      if ((res as any).code === 0 && (res as any).data) {
        setCategories((res as any).data)
        const tree = buildCategoryTree((res as any).data)
        setCategoryTree(tree)
      }
    } catch (error) {
      console.error('加载分类失败:', error)
    }
  }
  const loadCategoriesRef = useRef(loadCategories)
  loadCategoriesRef.current = loadCategories

  const buildCategoryTree = (categories: ServiceCategory[]): any[] => {
    return categories.map((cat) => ({
      label: cat.name,
      value: cat.id,
      children: cat.children ? buildCategoryTree(cat.children) : undefined,
    }))
  }

  const handleAdd = () => {
    setEditingService(null)
    form.resetFields()
    form.setFieldsValue({
      status: 'enabled',
      serviceType: 'other',
      cancellationPolicy: 'free',
    })
    setModalVisible(true)
  }

  const handleEdit = async (id: number) => {
    try {
      const res = await getServiceById(id)
      if ((res as any).code === 0 && (res as any).data) {
        setEditingService((res as any).data)
        form.setFieldsValue({
          ...(res as any).data,
          categoryId: (res as any).data.category,
        })
        setModalVisible(true)
      }
    } catch (error) {
      console.error('获取服务详情失败:', error)
      message.error('获取服务详情失败')
    }
  }

  const handleView = async (id: number) => {
    try {
      const res = await getServiceById(id)
      if ((res as any).code === 0 && (res as any).data) {
        setViewingService((res as any).data)
        setDrawerVisible(true)
      }
    } catch (error) {
      console.error('获取服务详情失败:', error)
      message.error('获取服务详情失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const res = await deleteService(id)
      if (res.code === 0) {
        message.success('删除成功')
        loadServicesRef.current()
      }
    } catch (error) {
      console.error('删除失败:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      const submitData = {
        ...values,
        category: values.categoryId,
        price: Number(values.price),
        basePrice: Number(values.basePrice || values.price),
        memberPrice: values.memberPrice ? Number(values.memberPrice) : undefined,
        maxCapacity: values.maxCapacity ? Number(values.maxCapacity) : undefined,
        availableCapacity: values.availableCapacity ? Number(values.availableCapacity) : undefined,
        duration: values.duration ? Number(values.duration) : undefined,
        advanceBookingHours: values.advanceBookingHours ? Number(values.advanceBookingHours) : undefined,
      }

      let res
      if (editingService) {
        res = await updateService(editingService.id!, submitData)
      } else {
        res = await addService(submitData)
      }

      if (res.code === 0) {
        message.success(editingService ? '更新成功' : '添加成功')
        setModalVisible(false)
        loadServicesRef.current()
      }
    } catch (error) {
      console.error('保存失败:', error)
      message.error('保存失败')
    }
  }

  const columns: ColumnsType<MerchantService> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '图片',
      dataIndex: 'image',
      key: 'image',
      width: 80,
      render: (image) =>
        image ? <Image src={image} width={50} height={50} style={{ objectFit: 'cover' }} /> : '-',
    },
    {
      title: '服务名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (category) => category || '-',
    },
    {
      title: '类型',
      dataIndex: 'serviceType',
      key: 'serviceType',
      width: 100,
      render: (type) => {
        const typeMap: Record<string, string> = {
          grooming: '美容',
          medical: '医疗',
          boarding: '寄养',
          training: '训练',
          transportation: '运输',
          funeral: '殡葬',
          other: '其他',
        }
        return <Tag>{typeMap[type || 'other'] || '其他'}</Tag>
      },
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price) => `¥${price?.toFixed(2) || '0.00'}`,
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      width: 80,
      render: (duration) => (duration ? `${duration}分钟` : '-'),
    },
    {
      title: '容量',
      key: 'capacity',
      width: 100,
      render: (_, record) =>
        record.maxCapacity ? `${record.availableCapacity || 0}/${record.maxCapacity}` : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Tag color={status === 'enabled' ? 'green' : 'red'}>
          {status === 'enabled' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record.id!)}
          >
            查看
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record.id!)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此服务吗？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const serviceTypeOptions = [
    { label: '美容', value: 'grooming' },
    { label: '医疗', value: 'medical' },
    { label: '寄养', value: 'boarding' },
    { label: '训练', value: 'training' },
    { label: '运输', value: 'transportation' },
    { label: '殡葬', value: 'funeral' },
    { label: '其他', value: 'other' },
  ]

  const cancellationPolicyOptions = [
    { label: '免费取消', value: 'free' },
    { label: '部分退款', value: 'partial' },
    { label: '不可取消', value: 'non_refundable' },
  ]

  return (
    <ConfigProvider
      theme={{
        components: {
          Table: {
            headerBg: '#fafafa',
          },
        },
      }}
    >
      <div style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2}>
            <ToolOutlined style={{ marginRight: 8 }} />
            服务管理
          </Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加服务
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={services}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: pagination.setPage,
            onShowSizeChange: (_, size) => pagination.setPageSize(size),
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1200 }}
        />

        <Modal
          title={editingService ? '编辑服务' : '添加服务'}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          width={800}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              status: 'enabled',
              serviceType: 'other',
              cancellationPolicy: 'free',
            }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="服务名称"
                  name="name"
                  rules={[{ required: true, message: '请输入服务名称' }]}
                >
                  <Input placeholder="请输入服务名称" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="服务分类" name="categoryId">
                  <Select
                    placeholder="请选择服务分类"
                    options={categoryTree}
                    showSearch
                    allowClear
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="服务类型"
                  name="serviceType"
                  rules={[{ required: true, message: '请选择服务类型' }]}
                >
                  <Select options={serviceTypeOptions} />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item
                  label="价格"
                  name="price"
                  rules={[{ required: true, message: '请输入价格' }]}
                >
                  <InputNumber
                    prefix="¥"
                    min={0}
                    precision={2}
                    style={{ width: '100%' }}
                    placeholder="请输入价格"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="服务时长 (分钟)" name="duration">
                  <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入时长" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="会员价格" name="memberPrice">
                  <InputNumber
                    prefix="¥"
                    min={0}
                    precision={2}
                    style={{ width: '100%' }}
                    placeholder="请输入会员价格"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="最大容量" name="maxCapacity">
                  <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入最大容量" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="可用容量" name="availableCapacity">
                  <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入可用容量" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="提前预约时间 (小时)" name="advanceBookingHours">
                  <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入提前预约时间" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="取消政策" name="cancellationPolicy">
                  <Select options={cancellationPolicyOptions} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item label="服务描述" name="description">
                  <TextArea rows={4} placeholder="请输入服务描述" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="图片 URL" name="image">
                  <Input placeholder="请输入图片 URL" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="状态" name="status" valuePropName="checked">
                  <Switch checkedChildren="启用" unCheckedChildren="禁用" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item style={{ marginTop: 24, textAlign: 'right' }}>
              <Button onClick={() => setModalVisible(false)} style={{ marginRight: 8 }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        <Drawer
          title="服务详情"
          placement="right"
          width={600}
          open={drawerVisible}
          onClose={() => setDrawerVisible(false)}
        >
          {viewingService && (
            <div>
              {viewingService.image && (
                <Image
                  src={viewingService.image}
                  alt={viewingService.name}
                  style={{ width: '100%', maxHeight: 300, objectFit: 'cover', marginBottom: 16 }}
                />
              )}
              <Title level={4}>{viewingService.name}</Title>
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                <div><strong>类型:</strong> {viewingService.serviceType || '-'}</div>
                <div><strong>分类:</strong> {viewingService.category || '-'}</div>
                <div><strong>价格:</strong> ¥{viewingService.price?.toFixed(2)}</div>
                <div><strong>会员价:</strong> ¥{viewingService.memberPrice?.toFixed(2) || '0.00'}</div>
                <div><strong>时长:</strong> {viewingService.duration ? `${viewingService.duration}分钟` : '-'}</div>
                <div><strong>容量:</strong> {viewingService.availableCapacity || 0}/{viewingService.maxCapacity || '-'}</div>
                <div><strong>状态:</strong> {viewingService.status === 'enabled' ? '启用' : '禁用'}</div>
                <div><strong>取消政策:</strong> {viewingService.cancellationPolicy || '-'}</div>
                <div><strong>提前预约:</strong> {viewingService.advanceBookingHours ? `${viewingService.advanceBookingHours}小时` : '-'}</div>
                <div><strong>描述:</strong></div>
                <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                  {viewingService.description || '暂无描述'}
                </div>
              </Space>
            </div>
          )}
        </Drawer>
      </div>
    </ConfigProvider>
  )
}

export default ServiceManagement
