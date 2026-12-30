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
  Drawer,
  Descriptions,
  Spin,
  Rate,
  Image,
  Tabs,
  List,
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
  AuditOutlined,
} from '@ant-design/icons'
import {
  getAllMerchants,
  updateMerchantStatus,
  deleteMerchant,
  getMerchantDetailById,
  Merchant,
  MerchantDetail,
} from '../../api/admin'
import { usePagination } from '../../hooks/usePagination'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { TextArea } = Input

const MerchantManagement: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isDetailVisible, setIsDetailVisible] = useState(false)
  const [isAuditVisible, setIsAuditVisible] = useState(false)
  const [currentMerchant, setCurrentMerchant] = useState<Merchant | null>(null)
  const [merchantDetail, setMerchantDetail] = useState<MerchantDetail | null>(null)
  const [form] = Form.useForm()
  const [auditForm] = Form.useForm()
  const pagination = usePagination(1, 10)

  useEffect(() => {
    fetchMerchantsRef.current()
  }, [statusFilter])

  const fetchMerchants = async () => {
    try {
      setLoading(true)
      const res = await getAllMerchants()
      setMerchants((res as any).data)
      pagination.setTotal((res as any).data.length)
    } catch (error) {
      message.error('获取商家列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchMerchantsRef = useRef(fetchMerchants)
  fetchMerchantsRef.current = fetchMerchants

  const fetchMerchantDetail = async (id: number) => {
    try {
      const res = await getMerchantDetailById(id)
      setMerchantDetail((res as any).data)
    } catch (error) {
      message.error('获取商家详情失败')
    }
  }

  const handleSearch = () => {
    fetchMerchants()
  }

  const handleReset = () => {
    setSearchText('')
    setStatusFilter('')
    fetchMerchants()
  }

  const handleEdit = (record: Merchant) => {
    setCurrentMerchant(record)
    form.setFieldsValue(record)
    setIsModalVisible(true)
  }

  const handleViewDetail = async (record: Merchant) => {
    setCurrentMerchant(record)
    await fetchMerchantDetail(record.id!)
    setIsDetailVisible(true)
  }

  const handleAudit = (record: Merchant) => {
    setCurrentMerchant(record)
    auditForm.resetFields()
    setIsAuditVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMerchant(id)
      message.success('删除成功')
      fetchMerchants()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleBatchDelete = async () => {
    try {
      await Promise.all(selectedRowKeys.map((id) => deleteMerchant(Number(id))))
      message.success('批量删除成功')
      setSelectedRowKeys([])
      fetchMerchants()
    } catch (error) {
      message.error('批量删除失败')
    }
  }

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateMerchantStatus(id, status)
      message.success('状态更新成功')
      fetchMerchants()
    } catch (error) {
      message.error('状态更新失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (currentMerchant) {
        message.success('更新成功')
      } else {
        message.success('创建成功')
      }
      setIsModalVisible(false)
      form.resetFields()
      fetchMerchants()
    } catch (error) {
      console.error('验证失败:', error)
    }
  }

  const handleAuditSubmit = async () => {
    try {
      const values = await auditForm.validateFields()
      message.success(`审核${values.status === 'approved' ? '通过' : '拒绝'}成功`)
      setIsAuditVisible(false)
      auditForm.resetFields()
      fetchMerchants()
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
      title: '商家名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '联系人',
      dataIndex: 'contactPerson',
      key: 'contactPerson',
      width: 120,
    },
    {
      title: '电话',
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      width: 200,
      ellipsis: true,
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      width: 100,
      render: (rating: number) => <Rate disabled defaultValue={rating || 0} />,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string, record: Merchant) => (
        <Select
          value={status}
          onChange={(value) => handleStatusChange(record.id!, value)}
          style={{ width: 100 }}
          size="small"
        >
          <Select.Option value="active">
            <CheckCircleOutlined /> 营业中
          </Select.Option>
          <Select.Option value="inactive">
            <CloseCircleOutlined /> 已关闭
          </Select.Option>
          <Select.Option value="pending">待审核</Select.Option>
        </Select>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: any, record: Merchant) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'pending' && (
            <Button
              type="link"
              size="small"
              icon={<AuditOutlined />}
              onClick={() => handleAudit(record)}
            >
              审核
            </Button>
          )}
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此商家吗？"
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

  const filteredMerchants = merchants.filter((merchant) => {
    const matchSearch =
      !searchText ||
      merchant.name.toLowerCase().includes(searchText.toLowerCase()) ||
      merchant.contactPerson?.toLowerCase().includes(searchText.toLowerCase()) ||
      merchant.phone?.includes(searchText)
    const matchStatus = !statusFilter || merchant.status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>商家管理</Title>
        <Text type="secondary">管理平台入驻商家信息</Text>
      </div>

      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索商家名称/联系人/电话"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="状态筛选"
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="active">营业中</Select.Option>
              <Select.Option value="inactive">已关闭</Select.Option>
              <Select.Option value="pending">待审核</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={24} md={8} lg={12}>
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
          dataSource={filteredMerchants}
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
        title={currentMerchant ? '编辑商家' : '添加商家'}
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
                label="商家名称"
                rules={[{ required: true, message: '请输入商家名称' }]}
              >
                <Input placeholder="请输入商家名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="contactPerson" label="联系人">
                <Input placeholder="请输入联系人" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="phone" label="联系电话" rules={[{ pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }]}>
                <Input placeholder="请输入联系电话" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="address" label="地址">
                <Input placeholder="请输入地址" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="description" label="商家描述">
                <TextArea rows={4} placeholder="请输入商家描述" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: '请选择状态' }]}
              >
                <Select placeholder="请选择状态">
                  <Select.Option value="active">营业中</Select.Option>
                  <Select.Option value="inactive">已关闭</Select.Option>
                  <Select.Option value="pending">待审核</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Drawer
        title="商家详情"
        placement="right"
        width={800}
        open={isDetailVisible}
        onClose={() => setIsDetailVisible(false)}
      >
        {merchantDetail && (
          <>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="商家 ID">{merchantDetail.id}</Descriptions.Item>
              <Descriptions.Item label="商家名称">{merchantDetail.name}</Descriptions.Item>
              <Descriptions.Item label="联系人">{merchantDetail.contactPerson || '-'}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{merchantDetail.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="地址" span={2}>{merchantDetail.address || '-'}</Descriptions.Item>
              <Descriptions.Item label="商家描述" span={2}>{merchantDetail.description || '-'}</Descriptions.Item>
              <Descriptions.Item label="评分">
                <Rate disabled defaultValue={merchantDetail.rating || 0} />
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={merchantDetail.status === 'active' ? 'green' : merchantDetail.status === 'pending' ? 'orange' : 'red'}>
                  {merchantDetail.status === 'active' ? '营业中' : merchantDetail.status === 'pending' ? '待审核' : '已关闭'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {dayjs(merchantDetail.createTime).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>

            <Tabs style={{ marginTop: 24 }} defaultActiveKey="services">
              <Tabs.TabPane tab="服务列表" key="services">
                <List
                  grid={{ gutter: 16, column: 1 }}
                  dataSource={merchantDetail.services || []}
                  renderItem={(item) => (
                    <List.Item>
                      <Card size="small" title={item.name}>
                        <Descriptions column={2} size="small">
                          <Descriptions.Item label="价格">¥{item.price}</Descriptions.Item>
                          <Descriptions.Item label="分类">{item.category || '-'}</Descriptions.Item>
                          <Descriptions.Item label="时长">{item.duration || 0}分钟</Descriptions.Item>
                          <Descriptions.Item label="状态">
                            <Tag color={item.status === 'enabled' ? 'green' : 'default'}>
                              {item.status === 'enabled' ? '启用' : '禁用'}
                            </Tag>
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    </List.Item>
                  )}
                />
              </Tabs.TabPane>
              <Tabs.TabPane tab="商品列表" key="products">
                <List
                  grid={{ gutter: 16, column: 1 }}
                  dataSource={merchantDetail.products || []}
                  renderItem={(item) => (
                    <List.Item>
                      <Card size="small" title={item.name}>
                        <Descriptions column={2} size="small">
                          <Descriptions.Item label="价格">¥{item.price}</Descriptions.Item>
                          <Descriptions.Item label="库存">{item.stock}</Descriptions.Item>
                          <Descriptions.Item label="销量">{item.sales}</Descriptions.Item>
                          <Descriptions.Item label="状态">
                            <Tag color={item.status === 'active' ? 'green' : 'default'}>
                              {item.status === 'active' ? '在售' : '下架'}
                            </Tag>
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    </List.Item>
                  )}
                />
              </Tabs.TabPane>
              <Tabs.TabPane tab="营业执照" key="license">
                {merchantDetail.licenseImage ? (
                  <Image
                    width="100%"
                    src={merchantDetail.licenseImage}
                    alt="营业执照"
                    style={{ borderRadius: 8 }}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                    暂无营业执照图片
                  </div>
                )}
              </Tabs.TabPane>
            </Tabs>
          </>
        )}
      </Drawer>

      <Modal
        title="商家审核"
        open={isAuditVisible}
        onOk={handleAuditSubmit}
        onCancel={() => setIsAuditVisible(false)}
        width={600}
        destroyOnClose
      >
        <Form form={auditForm} layout="vertical">
          <Form.Item
            name="status"
            label="审核结果"
            rules={[{ required: true, message: '请选择审核结果' }]}
          >
            <Select placeholder="请选择审核结果">
              <Select.Option value="approved">
                <CheckCircleOutlined /> 审核通过
              </Select.Option>
              <Select.Option value="rejected">
                <CloseCircleOutlined /> 审核拒绝
              </Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="reason" label="审核意见">
            <TextArea rows={4} placeholder="请输入审核意见（选填）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default MerchantManagement
