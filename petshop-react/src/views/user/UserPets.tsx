import { useState, useEffect , useRef } from 'react'
import { Table, Card, Button, Space, Modal, Form, Input, Select, Image, message, Tag, Popconfirm } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined
} from '@ant-design/icons'
import {
  getUserPets,
  addPet,
  updatePet,
  deletePet,
  type Pet
} from '../../api/user'
import { useAsync } from '../../hooks'

const UserPets: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingPet, setEditingPet] = useState<Pet | null>(null)
  const [form] = Form.useForm()

  const loadPetsRef = useRef<any>(undefined)
  useEffect(() => {
    loadPetsRef.current()
  }, [])

  const loadPets = async () => {
    try {
      setLoading(true)
      const response = await getUserPets()
      if ((response as any).code === 200) {
        setPets((response as any).data || [])
      }
    } catch (error) {
      console.error('Failed to load pets:', error)
      message.error('加载宠物列表失败')
    } finally {
      setLoading(false)
    }
  }
  loadPetsRef.current = loadPets

  const handleAdd = () => {
    setEditingPet(null)
    form.resetFields()
    form.setFieldsValue({
      gender: 'male',
      type: 'dog'
    })
    setModalVisible(true)
  }

  const handleEdit = (record: Pet) => {
    setEditingPet(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const response = await deletePet(id)
      if (response.code === 200) {
        message.success('删除成功')
        loadPetsRef.current()
      }
    } catch (error) {
      console.error('Failed to delete pet:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const response = editingPet
        ? await updatePet(editingPet.id!, values)
        : await addPet(values)

      if ((response as any).code === 200) {
        message.success(editingPet ? '更新成功' : '添加成功')
        setModalVisible(false)
        loadPetsRef.current()
      }
    } catch (error: any) {
      if (error.message && !error.message.includes('Validation')) {
        console.error('Failed to save pet:', error)
        message.error(editingPet ? '更新失败' : '添加失败')
      }
    }
  }

  const columns: ColumnsType<Pet> = [
    {
      title: '头像',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar: string) => (
        <Image
          src={avatar || 'https://via.placeholder.com/80x80?text=Pet'}
          width={50}
          height={50}
          style={{ borderRadius: '50%', objectFit: 'cover' }}
          fallback="https://via.placeholder.com/80x80?text=Pet"
        />
      )
    },
    {
      title: '昵称',
      dataIndex: 'name',
      key: 'name',
      width: 120
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => {
        const typeMap: Record<string, string> = {
          dog: '狗狗',
          cat: '猫咪',
          bird: '鸟类',
          fish: '鱼类',
          rabbit: '兔类',
          other: '其他'
        }
        return typeMap[type] || type
      }
    },
    {
      title: '品种',
      dataIndex: 'breed',
      key: 'breed',
      width: 120
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 80,
      render: (gender: string) => (
        <Tag color={gender === 'male' ? 'blue' : 'pink'}>
          {gender === 'male' ? '公' : '母'}
        </Tag>
      )
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
      width: 80,
      render: (age?: number) => age ? `${age}岁` : '-'
    },
    {
      title: '体重',
      dataIndex: 'weight',
      key: 'weight',
      width: 80,
      render: (weight?: number) => weight ? `${weight}kg` : '-'
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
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
            title="确定要删除这只宠物吗？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Card
        title="我的宠物"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加宠物
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={pets}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showTotal: (total) => `共 ${total} 只宠物`,
            showSizeChanger: true,
            showQuickJumper: true
          }}
        />
      </Card>

      <Modal
        title={editingPet ? '编辑宠物' : '添加宠物'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            gender: 'male',
            type: 'dog'
          }}
        >
          <Form.Item
            name="name"
            label="宠物昵称"
            rules={[{ required: true, message: '请输入宠物昵称' }]}
          >
            <Input placeholder="请输入宠物昵称" />
          </Form.Item>

          <Form.Item
            name="type"
            label="宠物类型"
            rules={[{ required: true, message: '请选择宠物类型' }]}
          >
            <Select placeholder="请选择宠物类型">
              <Select.Option value="dog">狗狗</Select.Option>
              <Select.Option value="cat">猫咪</Select.Option>
              <Select.Option value="bird">鸟类</Select.Option>
              <Select.Option value="fish">鱼类</Select.Option>
              <Select.Option value="rabbit">兔类</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="breed"
            label="品种"
            rules={[{ required: true, message: '请输入品种' }]}
          >
            <Input placeholder="请输入品种" />
          </Form.Item>

          <Form.Item
            name="gender"
            label="性别"
            rules={[{ required: true, message: '请选择性别' }]}
          >
            <Select placeholder="请选择性别">
              <Select.Option value="male">公</Select.Option>
              <Select.Option value="female">母</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="age"
            label="年龄"
            rules={[{ type: 'number', min: 0, max: 50, message: '年龄范围为 0-50' }]}
          >
            <Input type="number" placeholder="请输入年龄" addonAfter="岁" />
          </Form.Item>

          <Form.Item
            name="weight"
            label="体重"
            rules={[{ type: 'number', min: 0, max: 200, message: '体重范围为 0-200' }]}
          >
            <Input type="number" placeholder="请输入体重" addonAfter="kg" />
          </Form.Item>

          <Form.Item
            name="avatar"
            label="头像 URL"
          >
            <Input placeholder="请输入头像 URL" />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={4} placeholder="请输入宠物描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserPets
