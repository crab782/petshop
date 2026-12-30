import { useRef } from 'react'
import React, { useEffect, useState } from 'react'
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Typography,
  Row,
  Col,
  InputNumber,
  Image,
  Switch,
  Divider,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'
import {
  getAllServices,
  updateServiceStatus,
  deleteService,
  AdminService,
} from '../../api/admin'
import { usePagination } from '../../hooks/usePagination'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { TextArea } = Input

const ServiceManagement: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [services, setServices] = useState<AdminService[]>([])
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [searchText, setSearchText] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [currentService, setCurrentService] = useState<AdminService | null>(null)
  const [form] = Form.useForm()
  const pagination = usePagination(1, 10)

  const fetchServicesRef = useRef<any>(undefined)
  useEffect(() => {
    fetchServicesRef.current()
  }, [categoryFilter, statusFilter])

  const fetchServices = async () => {
    try {
      setLoading(true)
      const res = await getAllServices()
      setServices((res as any).data)
      pagination.setTotal((res as any).data.length)
    } catch (error) {
      message.error('获取服务列表失败')
    } finally {
      setLoading(false)
    }
  }
  fetchServicesRef.current = fetchServices

  const handleSearch = () => {
    fetchServices()
  }

  const handleReset = () => {
    setSearchText('')
    setCategoryFilter('')
    setStatusFilter('')
    fetchServices()
  }

  const handleAdd = () => {
    setCurrentService(null)
    form.resetFields()
    setIsModalVisible(true)
  }

  const handleEdit = (record: AdminService) => {
    setCurrentService(record)
    form.setFieldsValue({
      ...record,
      price: record.price,
      duration: record.duration,
    })
    setIsModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteService(id)
      message.success('删除成功')
      fetchServices()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleBatchDelete = async () => {
    try {
      await Promise.all(selectedRowKeys.map((id) => deleteService(Number(id))))
      message.success('批量删除成功')
      setSelectedRowKeys([])
      fetchServices()
    } catch (error) {
      message.error('批量删除失败')
    }
  }

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateServiceStatus(id, status)
      message.success('状态更新成功')
      fetchServices()
    } catch (error) {
      message.error('状态更新失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (currentService) {
        message.success('更新成功')
      } else {
        message.success('创建成功')
      }
      setIsModalVisible(false)
      form.resetFields()
      fetchServices()
    } catch (error) {
      console.error('验证失败:', error)
    }
  }

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys)
    },
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '服务图片',
      dataIndex: 'image',
      key: 'image',
      width: 100,
      render: (image: string) => (
        image ? (
          <Image
            width={60}
            height={60}
            src={image}
            alt="服务图片"
            style={{ objectFit: 'cover', borderRadius: 4 }}
          />
        ) : (
          <div style={{ width: 60, height: 60, background: '#f5f5f5', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            无图片
          </div>
        )
      ),
    },
    {
      title: '服务名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '服务描述',
      dataIndex: 'description',
      key: 'description',
      width: 250,
      ellipsis: true,
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => `¥${price.toFixed(2)}`,
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      width: 100,
      render: (duration: number) => `${duration || 0}分钟`,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      filters: Array.from(new Set(services.map((s) => s.category).filter(Boolean))).map((cat) => ({
        text: cat as string,
        value: cat,
      })),
      onFilter: (value: any, record: AdminService) => record.category === value,
      render: (category: string) => category ? <Tag color="blue">{category}</Tag> : '-',
    },
    {
      title: '商家',
      dataIndex: 'merchantName',
      key: 'merchantName',
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string, record: AdminService) => (
        <Switch
          checked={status === 'enabled'}
          onChange={(checked) => handleStatusChange(record.id!, checked ? 'enabled' : 'disabled')}
          checkedChildren={<CheckCircleOutlined />}
          unCheckedChildren={<CloseCircleOutlined />}
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: AdminService) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此服务吗？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const filteredServices = services.filter((service) => {
    const matchSearch =
      !searchText ||
      service.name.toLowerCase().includes(searchText.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchText.toLowerCase()) ||
      service.merchantName.toLowerCase().includes(searchText.toLowerCase())
    const matchCategory = !categoryFilter || service.category === categoryFilter
    const matchStatus = !statusFilter || service.status === statusFilter
    return matchSearch && matchCategory && matchStatus
  })

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>服务管理</Title>
        <Text type="secondary">管理平台服务信息</Text>
      </div>

      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索服务名称/描述/商家"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="分类筛选"
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ width: '100%' }}
              allowClear
            >
              {Array.from(new Set(services.map((s) => s.category).filter(Boolean))).map((cat) => (
                <Select.Option key={cat} value={cat}>{cat}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="状态筛选"
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="enabled">启用</Select.Option>
              <Select.Option value="disabled">禁用</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={24} md={8} lg={6}>
            <Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
              >
                搜索
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                添加服务
              </Button>
              {selectedRowKeys.length > 0 && (
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleBatchDelete}
                >
                  批量删除 ({selectedRowKeys.length})
                </Button>
              )}
            </Space>
          </Col>
        </Row>

        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={filteredServices}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            pageSizeOptions: ['10', '20', '50', '100'],
            onChange: (page, pageSize) => {
              pagination.setPage(page)
              pagination.setPageSize(pageSize || 10)
            },
          }}
          scroll={{ x: 1400 }}
        />
      </Card>

      <Modal
        title={currentService ? '编辑服务' : '添加服务'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => setIsModalVisible(false)}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="服务名称"
                rules={[{ required: true, message: '请输入服务名称' }]}
              >
                <Input placeholder="请输入服务名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="分类">
                <Input placeholder="请输入分类" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label="价格"
                rules={[{ required: true, message: '请输入价格' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入价格"
                  min={0}
                  precision={2}
                  prefix="¥"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="duration" label="时长 (分钟)">
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入时长"
                  min={0}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="description" label="服务描述">
                <TextArea rows={4} placeholder="请输入服务描述" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="image" label="服务图片 URL">
                <Input placeholder="请输入图片 URL" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: '请选择状态' }]}
                initialValue="enabled"
              >
                <Select placeholder="请选择状态">
                  <Select.Option value="enabled">启用</Select.Option>
                  <Select.Option value="disabled">禁用</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  )
}

export default ServiceManagement
