import { useState, useEffect, useMemo , useRef } from 'react'
import { message, Card, Table, Button, Input, Select, Tag, Space, Modal, Form, Avatar, Popconfirm } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  Bell,
  Clock,
  Calendar,
  Edit,
  Trash2,
  Check,
  Plus,
  Search
} from 'lucide-react'
import { getUserPets, type Pet } from '../../api/user'

interface Reminder {
  id: number
  userId: number
  petId: number
  petName?: string
  reminderType: 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'other'
  reminderTitle: string
  reminderContent?: string
  reminderTime: string
  repeatType: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'
  status: 'pending' | 'reminded' | 'completed' | 'cancelled'
  createdAt?: string
  updatedAt?: string
}

const Reminder: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [allReminders, setAllReminders] = useState<Reminder[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('添加提醒')
  const [isEdit, setIsEdit] = useState(false)
  const [currentReminderId, setCurrentReminderId] = useState<number | null>(null)
  const [form] = Form.useForm()

  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedPetId, setSelectedPetId] = useState<string>('')
  const [selectedType, setSelectedType] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const reminderTypes = [
    { value: 'vaccination', label: '疫苗接种', color: '#22c55e' },
    { value: 'deworming', label: '驱虫提醒', color: '#3b82f6' },
    { value: 'checkup', label: '体检提醒', color: '#f59e0b' },
    { value: 'medication', label: '用药提醒', color: '#a855f7' },
    { value: 'other', label: '其他', color: '#6b7280' }
  ]

  const statusOptions = [
    { value: 'pending', label: '待提醒' },
    { value: 'reminded', label: '已提醒' },
    { value: 'completed', label: '已完成' },
    { value: 'cancelled', label: '已取消' }
  ]

  const filteredReminders = useMemo(() => {
    let filtered = allReminders

    if (searchKeyword) {
      filtered = filtered.filter(reminder => {
        return (
          reminder.reminderTitle?.includes(searchKeyword) ||
          reminder.reminderContent?.includes(searchKeyword) ||
          reminder.petName?.includes(searchKeyword)
        )
      })
    }

    if (selectedPetId) {
      filtered = filtered.filter(reminder => String(reminder.petId) === selectedPetId)
    }

    if (selectedType) {
      filtered = filtered.filter(reminder => reminder.reminderType === selectedType)
    }

    if (selectedStatus) {
      filtered = filtered.filter(reminder => reminder.status === selectedStatus)
    }

    return filtered
  }, [allReminders, searchKeyword, selectedPetId, selectedType, selectedStatus])

  const total = filteredReminders.length
  const paginatedReminders = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return filteredReminders.slice(start, end)
  }, [filteredReminders, currentPage, pageSize])

  const fetchRemindersRef = useRef<any>(undefined)
  useEffect(() => {
    fetchRemindersRef.current()
    fetchPetsRef.current()
  }, [])

  const fetchReminders = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/user/reminders')
      const data = await response.json()
      const remindersData = data.data || data || []
      setAllReminders(remindersData)
      setReminders(remindersData)
    } catch {
      message.error('获取提醒列表失败')
    } finally {
      setLoading(false)
    }
  }
  fetchRemindersRef.current = fetchReminders

  const fetchPets = async () => {
    try {
      const response = await getUserPets()
      setPets((response as any).data || [])
    } catch {
      message.error('获取宠物列表失败')
    }
  }
  const fetchPetsRef = useRef(fetchPets)
  fetchPetsRef.current = fetchPets

  const handleAdd = () => {
    setIsEdit(false)
    setDialogTitle('添加提醒')
    setCurrentReminderId(null)
    form.resetFields()
    form.setFieldsValue({
      reminderType: 'vaccination',
      repeatType: 'none'
    })
    setModalVisible(true)
  }

  const handleEdit = (row: Reminder) => {
    setIsEdit(true)
    setDialogTitle('编辑提醒')
    setCurrentReminderId(row.id)
    form.setFieldsValue({
      petId: row.petId,
      reminderType: row.reminderType,
      reminderTitle: row.reminderTitle,
      reminderContent: row.reminderContent,
      reminderTime: row.reminderTime,
      repeatType: row.repeatType || 'none'
    })
    setModalVisible(true)
  }

  const handleDelete = async (row: Reminder) => {
    try {
      await fetch(`/api/user/reminders/${row.id}`, {
        method: 'DELETE'
      })
      message.success('删除成功')
      fetchRemindersRef.current()
    } catch {
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const data = {
        userId: 1,
        petId: values.petId,
        reminderType: values.reminderType,
        reminderTitle: values.reminderTitle,
        reminderContent: values.reminderContent,
        reminderTime: values.reminderTime,
        repeatType: values.repeatType
      }

      if (isEdit && currentReminderId) {
        await fetch(`/api/user/reminders/${currentReminderId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        message.success('更新成功')
      } else {
        await fetch('/api/user/reminders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        message.success('添加成功')
      }
      setModalVisible(false)
      fetchRemindersRef.current()
    } catch (error: any) {
      if (!error.message.includes('Validation')) {
        message.error(isEdit ? '更新失败' : '添加失败')
      }
    }
  }

  const handleMarkCompleted = async (row: Reminder) => {
    try {
      await fetch(`/api/user/reminders/${row.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      })
      message.success('标记为已完成')
      fetchRemindersRef.current()
    } catch {
      message.error('操作失败')
    }
  }

  const handleMarkSent = async (row: Reminder) => {
    try {
      await fetch(`/api/user/reminders/${row.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'reminded' })
      })
      message.success('标记为已提醒')
      fetchRemindersRef.current()
    } catch {
      message.error('操作失败')
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setSelectedPetId('')
    setSelectedType('')
    setSelectedStatus('')
    setCurrentPage(1)
  }

  const getTypeLabel = (type: string) => {
    const item = reminderTypes.find(t => t.value === type)
    return item?.label || type
  }

  const getTypeColor = (type: string) => {
    const item = reminderTypes.find(t => t.value === type)
    return item?.color || '#666666'
  }

  const getStatusTagColor = (status: string) => {
    const colorMap: Record<string, string> = {
      completed: 'green',
      reminded: 'gold',
      pending: 'blue',
      cancelled: 'red'
    }
    return colorMap[status] || 'default'
  }

  const getStatusText = (status: string) => {
    const textMap: Record<string, string> = {
      completed: '已完成',
      reminded: '已提醒',
      pending: '待提醒',
      cancelled: '已取消'
    }
    return textMap[status] || status
  }

  const columns: ColumnsType<Reminder> = [
    {
      title: '类型',
      dataIndex: 'reminderType',
      key: 'reminderType',
      width: 120,
      render: (type: string) => (
        <Tag color={getTypeColor(type)}>{getTypeLabel(type)}</Tag>
      )
    },
    {
      title: '宠物',
      dataIndex: 'petId',
      key: 'petId',
      width: 120,
      render: (petId: number, record: Reminder) => {
        const pet = pets.find(p => p.id === petId)
        return (
          <Space>
            <Avatar src={pet?.avatar} size="small" />
            <span>{record.petName || pet?.name}</span>
          </Space>
        )
      }
    },
    {
      title: '提醒内容',
      key: 'content',
      width: 200,
      render: (_: any, record: Reminder) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.reminderTitle}</div>
          {record.reminderContent && (
            <div style={{ fontSize: 12, color: '#999' }}>{record.reminderContent}</div>
          )}
        </div>
      )
    },
    {
      title: '提醒时间',
      dataIndex: 'reminderTime',
      key: 'reminderTime',
      width: 180,
      render: (time: string) => (
        <Space>
          <Calendar size={14} />
          <span>{time}</span>
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusTagColor(status)}>{getStatusText(status)}</Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_: any, record: Reminder) => (
        <Space>
          {record.status === 'pending' && (
            <>
              <Button
                type="link"
                size="small"
                icon={<Check size={14} />}
                onClick={() => handleMarkCompleted(record)}
              >
                完成
              </Button>
              <Button
                type="link"
                size="small"
                onClick={() => handleMarkSent(record)}
              >
                已提醒
              </Button>
            </>
          )}
          <Button
            type="link"
            size="small"
            icon={<Edit size={14} />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除该提醒吗？"
            onConfirm={() => handleDelete(record)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<Trash2 size={14} />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 8 }}>提醒管理</h1>
          <p style={{ fontSize: 14, color: '#666', margin: 0 }}>管理宠物的疫苗接种、驱虫、体检等提醒</p>
        </div>

        <Card style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索提醒标题、内容、宠物名称"
                style={{ width: 300, paddingLeft: 32 }}
                prefix={<Search size={16} style={{ color: '#999' }} />}
              />
            </div>

            <Select
              value={selectedPetId || undefined}
              onChange={setSelectedPetId}
              placeholder="选择宠物"
              style={{ width: 200 }}
              allowClear
            >
              {pets.map(pet => (
                <Select.Option key={pet.id} value={String(pet.id)}>
                  {pet.name}
                </Select.Option>
              ))}
            </Select>

            <Select
              value={selectedType || undefined}
              onChange={setSelectedType}
              placeholder="提醒类型"
              style={{ width: 150 }}
              allowClear
            >
              {reminderTypes.map(type => (
                <Select.Option key={type.value} value={type.value}>
                  {type.label}
                </Select.Option>
              ))}
            </Select>

            <Select
              value={selectedStatus || undefined}
              onChange={setSelectedStatus}
              placeholder="状态"
              style={{ width: 120 }}
              allowClear
            >
              {statusOptions.map(status => (
                <Select.Option key={status.value} value={status.value}>
                  {status.label}
                </Select.Option>
              ))}
            </Select>

            <Button onClick={resetFilters}>重置</Button>
            <Button type="primary" icon={<Plus size={16} />} onClick={handleAdd}>
              添加提醒
            </Button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
            <span style={{ fontSize: 14, color: '#666' }}>共 {total} 条提醒</span>
          </div>
        </Card>

        <Card>
          <Table
            columns={columns}
            dataSource={paginatedReminders}
            rowKey="id"
            loading={loading}
            pagination={{
              current: currentPage,
              pageSize,
              total,
              showTotal: (total) => `共 ${total} 条`,
              showSizeChanger: true,
              showQuickJumper: true,
              onChange: (page, pageSize) => {
                setCurrentPage(page)
                setPageSize(pageSize)
              }
            }}
            locale={{ emptyText: '暂无提醒' }}
          />
        </Card>

        <Modal
          title={dialogTitle}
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
              reminderType: 'vaccination',
              repeatType: 'none'
            }}
          >
            <Form.Item
              name="petId"
              label="宠物"
              rules={[{ required: true, message: '请选择宠物' }]}
            >
              <Select placeholder="请选择宠物">
                {pets.map(pet => (
                  <Select.Option key={pet.id} value={pet.id}>
                    <Space>
                      <Avatar src={pet.avatar} size="small" />
                      {pet.name}
                    </Space>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="reminderType"
              label="提醒类型"
              rules={[{ required: true, message: '请选择提醒类型' }]}
            >
              <Select placeholder="请选择提醒类型">
                {reminderTypes.map(type => (
                  <Select.Option key={type.value} value={type.value}>
                    {type.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="reminderTitle"
              label="提醒标题"
              rules={[{ required: true, message: '请输入提醒标题' }]}
            >
              <Input placeholder="请输入提醒标题" maxLength={100} />
            </Form.Item>

            <Form.Item
              name="reminderContent"
              label="提醒内容"
            >
              <Input.TextArea rows={3} placeholder="请输入提醒内容（选填）" maxLength={500} />
            </Form.Item>

            <Form.Item
              name="reminderTime"
              label="提醒时间"
              rules={[{ required: true, message: '请选择提醒时间' }]}
            >
              <Input type="datetime-local" />
            </Form.Item>

            <Form.Item
              name="repeatType"
              label="重复模式"
            >
              <Select placeholder="请选择重复模式">
                <Select.Option value="none">不重复</Select.Option>
                <Select.Option value="daily">每天</Select.Option>
                <Select.Option value="weekly">每周</Select.Option>
                <Select.Option value="monthly">每月</Select.Option>
                <Select.Option value="yearly">每年</Select.Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  )
}

export default Reminder
