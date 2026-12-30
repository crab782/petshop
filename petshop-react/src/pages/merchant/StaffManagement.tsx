import React, { useState } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Typography,
  Tag,
  ConfigProvider,
  Popconfirm,
  Avatar,
  Row,
  Col,
  Radio,
} from 'antd'
import {
  TeamOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'

const { Title } = Typography

interface Staff {
  id: number
  name: string
  phone: string
  email?: string
  role: 'manager' | 'groomer' | 'veterinarian' | 'receptionist' | 'assistant'
  status: 'active' | 'inactive'
  avatar?: string
  hireDate?: string
  description?: string
}

const StaffManagement: React.FC = () => {
  const [form] = Form.useForm()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null)
  const [staffs, setStaffs] = useState<Staff[]>([
    {
      id: 1,
      name: '张三',
      phone: '13800138001',
      email: 'zhangsan@petshop.com',
      role: 'manager',
      status: 'active',
      hireDate: '2023-01-15',
      description: '店长，负责店铺整体运营管理',
    },
    {
      id: 2,
      name: '李四',
      phone: '13800138002',
      email: 'lisi@petshop.com',
      role: 'groomer',
      status: 'active',
      hireDate: '2023-03-20',
      description: '高级美容师，5 年宠物美容经验',
    },
    {
      id: 3,
      name: '王五',
      phone: '13800138003',
      email: 'wangwu@petshop.com',
      role: 'veterinarian',
      status: 'active',
      hireDate: '2023-06-10',
      description: '执业兽医师，负责宠物医疗服务',
    },
    {
      id: 4,
      name: '赵六',
      phone: '13800138004',
      role: 'receptionist',
      status: 'active',
      hireDate: '2023-09-01',
      description: '前台接待，负责客户接待和预约安排',
    },
  ])
  const [loading, setLoading] = useState(false)

  const handleAdd = () => {
    setEditingStaff(null)
    form.resetFields()
    form.setFieldsValue({
      status: 'active',
      role: 'assistant',
    })
    setModalVisible(true)
  }

  const handleEdit = (record: Staff) => {
    setEditingStaff(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = (id: number) => {
    setStaffs(staffs.filter((s) => s.id !== id))
    message.success('删除成功')
  }

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true)
      if (editingStaff) {
        setStaffs(staffs.map((s) => (s.id === editingStaff.id ? { ...s, ...values } : s)))
        message.success('更新成功')
      } else {
        const newStaff: Staff = {
          id: Math.max(0, ...staffs.map((s) => s.id)) + 1,
          ...values,
        }
        setStaffs(prev => ([...prev, newStaff]))
        message.success('添加成功')
      }
      setModalVisible(false)
    } catch (error) {
      console.error('保存失败:', error)
      message.error('保存失败')
    } finally {
      setLoading(false)
    }
  }

  const roleMap: Record<string, { color: string; text: string }> = {
    manager: { color: 'red', text: '店长' },
    groomer: { color: 'blue', text: '美容师' },
    veterinarian: { color: 'purple', text: '兽医师' },
    receptionist: { color: 'green', text: '前台' },
    assistant: { color: 'orange', text: '助理' },
  }

  const columns: ColumnsType<Staff> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '头像',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar, record) => (
        <Avatar
          src={avatar}
          icon={<UserOutlined />}
          size={40}
          style={{ backgroundColor: avatar ? undefined : '#1890ff' }}
        />
      ),
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role) => {
        const config = roleMap[role] || { color: 'default', text: role }
        return <Tag color={config.color}>{config.text}</Tag>
      },
    },
    {
      title: '联系电话',
      dataIndex: 'phone',
      key: 'phone',
      width: 130,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 180,
      ellipsis: true,
    },
    {
      title: '入职日期',
      dataIndex: 'hireDate',
      key: 'hireDate',
      width: 120,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>
          {status === 'active' ? '在职' : '离职'}
        </Tag>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此员工吗？"
            onConfirm={() => handleDelete(record.id)}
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

  const roleOptions = [
    { label: '店长', value: 'manager' },
    { label: '美容师', value: 'groomer' },
    { label: '兽医师', value: 'veterinarian' },
    { label: '前台', value: 'receptionist' },
    { label: '助理', value: 'assistant' },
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
            <TeamOutlined style={{ marginRight: 8 }} />
            员工管理
          </Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加员工
          </Button>
        </div>

        <Card>
          <Table
            columns={columns}
            dataSource={staffs}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
            scroll={{ x: 1200 }}
          />
        </Card>

        <Modal
          title={editingStaff ? '编辑员工' : '添加员工'}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          width={700}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              status: 'active',
              role: 'assistant',
            }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="姓名"
                  name="name"
                  rules={[{ required: true, message: '请输入姓名' }]}
                >
                  <Input placeholder="请输入姓名" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item
                  label="角色"
                  name="role"
                  rules={[{ required: true, message: '请选择角色' }]}
                >
                  <Radio.Group options={roleOptions} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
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

              <Col span={12}>
                <Form.Item
                  label="邮箱"
                  name="email"
                  rules={[{ type: 'email', message: '请输入正确的邮箱' }]}
                >
                  <Input placeholder="请输入邮箱" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="入职日期" name="hireDate">
                  <Input type="date" placeholder="请选择入职日期" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="状态" name="status" valuePropName="checked">
                  <Select>
                    <Select.Option value="active">在职</Select.Option>
                    <Select.Option value="inactive">离职</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item label="头像 URL" name="avatar">
                  <Input placeholder="请输入头像 URL" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item label="描述" name="description">
                  <Input.TextArea rows={4} placeholder="请输入员工描述" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item style={{ marginTop: 24, textAlign: 'right' }}>
              <Button onClick={() => setModalVisible(false)} style={{ marginRight: 8 }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </ConfigProvider>
  )
}

export default StaffManagement
