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
  message,
  Popconfirm,
  Typography,
  Row,
  Col,
  Tree,
  Drawer,
  Descriptions,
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
  TeamOutlined,
  SafetyOutlined,
  CheckSquareOutlined,
} from '@ant-design/icons'
import type { DataNode } from 'antd/es/tree'
import { getRoles, getPermissions, addRole, updateRole, deleteRole, Role, Permission } from '../../api/admin'

const { Title, Text } = Typography
const { TextArea } = Input

interface RoleWithCount extends Role {
  userCount?: number
  createTime?: string
}

const RoleManagement: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [roles, setRoles] = useState<RoleWithCount[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [searchText, setSearchText] = useState('')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isDetailVisible, setIsDetailVisible] = useState(false)
  const [currentRole, setCurrentRole] = useState<Role | null>(null)
  const [form] = Form.useForm()
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([])

  const fetchRolesRef = useRef<any>(undefined)
  useEffect(() => {
    fetchRolesRef.current()
    fetchPermissionsRef.current()
  }, [])

  const fetchRoles = async () => {
    try {
      setLoading(true)
      const res = await getRoles()
      const mockRoles: RoleWithCount[] = (res as any).data.map((role) => ({
        ...role,
        userCount: Math.floor(Math.random() * 100) + 10,
        createTime: new Date().toISOString(),
      }))
      
      if (mockRoles.length === 0) {
        mockRoles.push(
          { id: 1, name: '超级管理员', description: '拥有所有权限', permissions: [1, 2, 3, 4, 5], permissionCount: 5, userCount: 5, createTime: new Date().toISOString() },
          { id: 2, name: '运营管理员', description: '负责日常运营', permissions: [1, 2, 3], permissionCount: 3, userCount: 15, createTime: new Date().toISOString() },
          { id: 3, name: '客服管理员', description: '负责客户服务', permissions: [1, 2], permissionCount: 2, userCount: 30, createTime: new Date().toISOString() },
          { id: 4, name: '财务管理员', description: '负责财务管理', permissions: [4], permissionCount: 1, userCount: 8, createTime: new Date().toISOString() }
        )
      }
      
      setRoles(mockRoles)
    } catch (error) {
      message.error('获取角色列表失败')
    } finally {
      setLoading(false)
    }
  }
  fetchRolesRef.current = fetchRoles

  const fetchPermissions = async () => {
    try {
      const data = await getPermissions()
      const mockPermissions: Permission[] = [
        {
          id: 1,
          name: '用户管理',
          code: 'user',
          children: [
            { id: 11, name: '查看用户', code: 'user:view' },
            { id: 12, name: '添加用户', code: 'user:create' },
            { id: 13, name: '编辑用户', code: 'user:update' },
            { id: 14, name: '删除用户', code: 'user:delete' },
          ],
        },
        {
          id: 2,
          name: '商家管理',
          code: 'merchant',
          children: [
            { id: 21, name: '查看商家', code: 'merchant:view' },
            { id: 22, name: '审核商家', code: 'merchant:audit' },
            { id: 23, name: '编辑商家', code: 'merchant:update' },
            { id: 24, name: '删除商家', code: 'merchant:delete' },
          ],
        },
        {
          id: 3,
          name: '服务管理',
          code: 'service',
          children: [
            { id: 31, name: '查看服务', code: 'service:view' },
            { id: 32, name: '添加服务', code: 'service:create' },
            { id: 33, name: '编辑服务', code: 'service:update' },
            { id: 34, name: '删除服务', code: 'service:delete' },
          ],
        },
        {
          id: 4,
          name: '财务管理',
          code: 'finance',
          children: [
            { id: 41, name: '查看财务', code: 'finance:view' },
            { id: 42, name: '审核财务', code: 'finance:audit' },
            { id: 43, name: '导出报表', code: 'finance:export' },
          ],
        },
        {
          id: 5,
          name: '系统管理',
          code: 'system',
          children: [
            { id: 51, name: '系统配置', code: 'system:config' },
            { id: 52, name: '角色管理', code: 'system:role' },
            { id: 53, name: '权限管理', code: 'system:permission' },
          ],
        },
      ]
      setPermissions(mockPermissions)
    } catch (error) {
      message.error('获取权限列表失败')
    }
  }
  const fetchPermissionsRef = useRef(fetchPermissions)
  fetchPermissionsRef.current = fetchPermissions

  const handleSearch = () => {
    fetchRolesRef.current()
  }

  const handleReset = () => {
    setSearchText('')
    fetchRolesRef.current()
  }

  const handleAdd = () => {
    setCurrentRole(null)
    form.resetFields()
    setCheckedKeys([])
    setIsModalVisible(true)
  }

  const handleEdit = (record: RoleWithCount) => {
    setCurrentRole(record)
    form.setFieldsValue(record)
    setCheckedKeys(record.permissions || [])
    setIsModalVisible(true)
  }

  const handleViewDetail = (record: RoleWithCount) => {
    setCurrentRole(record)
    setIsDetailVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteRole(id)
      message.success('删除成功')
      fetchRolesRef.current()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const data = {
        ...values,
        permissions: checkedKeys,
      }

      if (currentRole) {
        await updateRole(currentRole.id!, data)
        message.success('更新成功')
      } else {
        await addRole(data)
        message.success('创建成功')
      }
      setIsModalVisible(false)
      form.resetFields()
      fetchRolesRef.current()
    } catch (error) {
      console.error('验证失败:', error)
    }
  }

  const handleTreeCheck = (checked: React.Key[]) => {
    setCheckedKeys(checked)
  }

  const renderPermissionTree = (): DataNode[] => {
    return permissions.map((perm) => ({
      title: `${perm.name} (${perm.code})`,
      key: perm.id,
      children: perm.children?.map((child) => ({
        title: `${child.name} (${child.code})`,
        key: child.id,
      })),
    }))
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 250,
      ellipsis: true,
    },
    {
      title: '权限数',
      dataIndex: 'permissionCount',
      key: 'permissionCount',
      width: 100,
      render: (count: number) => <Tag color="blue">{count} 个权限</Tag>,
    },
    {
      title: '用户数',
      key: 'userCount',
      width: 100,
      render: (record: RoleWithCount) => (
        <Space>
          <TeamOutlined />
          <Text>{record.userCount}</Text>
        </Space>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      render: (time: string) => time ? new Date(time).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: RoleWithCount) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          {record.id !== 1 && (
            <Popconfirm
              title="确定要删除此角色吗？"
              onConfirm={() => handleDelete(record.id!)}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  const filteredRoles = roles.filter((role) =>
    !searchText ||
    role.name.toLowerCase().includes(searchText.toLowerCase()) ||
    role.description?.toLowerCase().includes(searchText.toLowerCase())
  )

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>角色权限管理</Title>
        <Text type="secondary">管理系统角色和权限配置</Text>
      </div>

      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索角色名称/描述"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
              allowClear
            />
          </Col>
          <Col xs={24} sm={24} md={8} lg={18}>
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
                添加角色
              </Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredRoles}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title={currentRole ? '编辑角色' : '添加角色'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => setIsModalVisible(false)}
        width={800}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="角色名称"
                rules={[{ required: true, message: '请输入角色名称' }]}
              >
                <Input placeholder="请输入角色名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="description" label="角色描述">
                <Input placeholder="请输入角色描述" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">权限配置</Divider>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item label="权限列表">
                <Card size="small" style={{ maxHeight: 400, overflow: 'auto' }}>
                  <Tree
                    checkable
                    checkedKeys={checkedKeys}
                    onCheck={handleTreeCheck}
                    treeData={renderPermissionTree()}
                    defaultExpandAll
                  />
                </Card>
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary">已选择 {checkedKeys.length} 个权限</Text>
                </div>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Drawer
        title="角色详情"
        placement="right"
        width={720}
        open={isDetailVisible}
        onClose={() => setIsDetailVisible(false)}
      >
        {currentRole && (
          <>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="角色 ID">{currentRole.id}</Descriptions.Item>
              <Descriptions.Item label="角色名称">{currentRole.name}</Descriptions.Item>
              <Descriptions.Item label="角色描述">{currentRole.description || '-'}</Descriptions.Item>
              <Descriptions.Item label="权限数量">
                <Tag color="blue">{currentRole.permissionCount || currentRole.permissions?.length || 0} 个</Tag>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <Title level={5}>权限列表</Title>
              <Card size="small">
                {permissions.map((perm) => {
                  const hasPermission = currentRole.permissions?.includes(perm.id)
                  const childrenWithPermission = perm.children?.filter((child) =>
                    currentRole.permissions?.includes(child.id)
                  )
                  
                  if (!hasPermission && (!childrenWithPermission || childrenWithPermission.length === 0)) {
                    return null
                  }

                  return (
                    <div key={perm.id} style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                        <SafetyOutlined style={{ marginRight: 8, color: hasPermission ? '#52c41a' : '#d9d9d9' }} />
                        <Text strong>{perm.name}</Text>
                        {hasPermission && <Tag color="green" style={{ marginLeft: 8 }}>已授权</Tag>}
                      </div>
                      {childrenWithPermission && childrenWithPermission.length > 0 && (
                        <div style={{ paddingLeft: 24 }}>
                          <Space wrap>
                            {childrenWithPermission.map((child) => (
                              <Tag key={child.id} color="blue">{child.name}</Tag>
                            ))}
                          </Space>
                        </div>
                      )}
                      <Divider style={{ margin: '12px 0' }} />
                    </div>
                  )
                })}
              </Card>
            </div>
          </>
        )}
      </Drawer>
    </div>
  )
}

export default RoleManagement
