import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Button, Table, Tag, Tabs, Skeleton, Empty, Select, Input, Row, Col } from 'antd'
import { FileText, Calendar, ArrowRight, Loader2 } from 'lucide-react'
import { getMedicalRecords } from '../../api/user'

const { Search: SearchInput } = Input
const { RangePicker } = DatePicker

interface MedicalRecord {
  id: number
  petId: number
  petName: string
  hospitalName: string
  doctorName: string
  diagnosis: string
  treatment: string
  visitDate: string
  nextVisitDate: string
  status: string
  type: string
}

import { DatePicker } from 'antd'

const MedicalRecordList: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [activeTab, setActiveTab] = useState('all')
  const [filters, setFilters] = useState({
    petId: '',
    keyword: '',
    dateRange: null as [string, string] | null
  })

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  const typeMap: Record<string, string> = {
    checkup: '体检',
    treatment: '诊疗',
    surgery: '手术',
    vaccination: '疫苗',
    other: '其他'
  }

  const statusMap: Record<string, { text: string; color: string }> = {
    pending: { text: '待就诊', color: 'orange' },
    completed: { text: '已完成', color: 'green' },
    cancelled: { text: '已取消', color: 'default' }
  }

  useEffect(() => {
    loadRecords()
  }, [activeTab])

  const loadRecords = async () => {
    setLoading(true)
    try {
      const res = await getMedicalRecords({
        type: activeTab === 'all' ? '' : activeTab,
        ...filters
      })
      setRecords(res.data.records || res.data.list || [])
    } catch {
      message.error('加载病历记录失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    loadRecords()
  }

  const columns = [
    {
      title: '宠物名称',
      dataIndex: 'petName',
      key: 'petName',
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span>
    },
    {
      title: '就诊类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => <Tag color="blue">{typeMap[type] || type}</Tag>
    },
    {
      title: '医院',
      dataIndex: 'hospitalName',
      key: 'hospitalName'
    },
    {
      title: '医生',
      dataIndex: 'doctorName',
      key: 'doctorName'
    },
    {
      title: '诊断',
      dataIndex: 'diagnosis',
      key: 'diagnosis',
      ellipsis: true
    },
    {
      title: '就诊日期',
      dataIndex: 'visitDate',
      key: 'visitDate',
      render: (date: string) => formatDate(date)
    },
    {
      title: '下次就诊',
      dataIndex: 'nextVisitDate',
      key: 'nextVisitDate',
      render: (date: string) => date ? formatDate(date) : '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const info = statusMap[status] || { text: status, color: 'default' }
        return <Tag color={info.color}>{info.text}</Tag>
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: MedicalRecord) => (
        <Button
          type="link"
          onClick={() => navigate(`/user/medical-record/${record.id}`)}
        >
          查看详情
        </Button>
      )
    }
  ]

  const tabItems = [
    { key: 'all', label: '全部' },
    { key: 'checkup', label: '体检' },
    { key: 'treatment', label: '诊疗' },
    { key: 'surgery', label: '手术' },
    { key: 'vaccination', label: '疫苗' }
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <FileText size={28} style={{ color: '#3b82f6' }} />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>病历记录</h2>
        </div>

        <Card style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <SearchInput
                placeholder="搜索诊断、医院..."
                value={filters.keyword}
                onChange={e => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
                onSearch={handleSearch}
                enterButton
              />
            </Col>
            <Col xs={12} md={6}>
              <Select
                style={{ width: '100%' }}
                placeholder="选择宠物"
                value={filters.petId}
                onChange={val => setFilters(prev => ({ ...prev, petId: val }))}
                allowClear
              >
                <Select.Option value="1">小白</Select.Option>
                <Select.Option value="2">小黑</Select.Option>
              </Select>
            </Col>
            <Col xs={12} md={6}>
              <RangePicker
                style={{ width: '100%' }}
                onChange={dates => setFilters(prev => ({
                  ...prev,
                  dateRange: dates ? [dates[0]!.toISOString(), dates[1]!.toISOString()] : null
                }))}
              />
            </Col>
            <Col xs={24} md={4}>
              <Button type="primary" block onClick={handleSearch}>
                搜索
              </Button>
            </Col>
          </Row>
        </Card>

        <Card>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems.map(item => ({
              key: item.key,
              label: item.label
            }))}
          />

          {loading ? (
            <Skeleton active />
          ) : records.length === 0 ? (
            <Empty description="暂无病历记录" />
          ) : (
            <Table
              dataSource={records}
              columns={columns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          )}
        </Card>
      </div>
    </div>
  )
}

export default MedicalRecordList
