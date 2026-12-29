import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Input, Select, Badge, List, message, Spin, Button } from 'antd'
import { Search, Clock, Check } from 'lucide-react'

interface Announcement {
  id: number
  title: string
  content: string
  publishTime: string
  category?: string
  summary?: string
}

const UserAnnouncements: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [announcementList, setAnnouncementList] = useState<Announcement[]>([])
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [readAnnouncements, setReadAnnouncements] = useState<Set<number>>(new Set())

  const categories = [
    { label: '全部', value: 'all' },
    { label: '系统公告', value: 'system' },
    { label: '活动通知', value: 'activity' },
    { label: '服务更新', value: 'update' },
    { label: '其他', value: 'other' }
  ]

  useEffect(() => {
    fetchAnnouncementsRef.current()
    loadReadStatusRef.current()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/user/announcements')
      const data = await response.json()
      const announcements = (data.data || data || []).map((item: any) => ({
        ...item,
        summary: item.content ? item.content.substring(0, 100) + (item.content.length > 100 ? '...' : '') : '',
        category: item.category || 'other'
      }))
      setAnnouncementList(announcements)
    } catch {
      message.error('获取公告列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchAnnouncementsRef = useRef(fetchAnnouncements)
  fetchAnnouncementsRef.current = fetchAnnouncements

  const loadReadStatus = () => {
    const stored = localStorage.getItem('readAnnouncements')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setReadAnnouncements(new Set(parsed))
      } catch {
        setReadAnnouncements(new Set())
      }
    }
  }
  const loadReadStatusRef = useRef(loadReadStatus)
  loadReadStatusRef.current = loadReadStatus

  const saveReadStatus = (ids: number[]) => {
    localStorage.setItem('readAnnouncements', JSON.stringify(ids))
  }

  const handleViewDetail = (item: Announcement) => {
    navigate(`/user/announcements/${item.id}`)
  }

  const handleSearch = () => {
  }

  const isRead = (id: number) => {
    return readAnnouncements.has(id)
  }

  const getCategoryLabel = (value: string) => {
    const cat = categories.find(c => c.value === value)
    return cat ? cat.label : '其他'
  }

  const getCategoryColor = (value: string) => {
    const colorMap: Record<string, string> = {
      system: 'red',
      activity: 'orange',
      update: 'green',
      other: 'default'
    }
    return colorMap[value] || 'default'
  }

  const filteredList = announcementList.filter(item => {
    const matchKeyword = !searchKeyword || 
      item.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      (item.content && item.content.toLowerCase().includes(searchKeyword.toLowerCase()))
    
    const matchCategory = selectedCategory === 'all' || item.category === selectedCategory
    
    return matchKeyword && matchCategory
  })

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 24 }}>平台公告</h1>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <Input
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="搜索公告标题或内容"
            style={{ width: 300 }}
            onPressEnter={handleSearch}
            prefix={<Search size={16} style={{ color: '#999' }} />}
          />

          <Select
            value={selectedCategory}
            onChange={setSelectedCategory}
            style={{ width: 150 }}
          >
            {categories.map(cat => (
              <Select.Option key={cat.value} value={cat.value}>{cat.label}</Select.Option>
            ))}
          </Select>
        </div>
      </Card>

      <Card title="公告列表" extra={<span style={{ fontSize: 14, color: '#999' }}>共 {filteredList.length} 条公告</span>}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <Spin size="large" />
          </div>
        ) : filteredList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>暂无公告</div>
        ) : (
          <List
            dataSource={filteredList}
            renderItem={(item) => (
              <List.Item
                onClick={() => handleViewDetail(item)}
                style={{
                  padding: 16,
                  cursor: 'pointer',
                  opacity: isRead(item.id) ? 0.7 : 1,
                  transition: 'background-color 0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {!isRead(item.id) && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#1890ff' }} />}
                      <span style={{ fontSize: 16, fontWeight: 500 }}>{item.title}</span>
                    </span>
                    <Badge color={getCategoryColor(item.category || 'other')} text={getCategoryLabel(item.category || 'other')} />
                  </div>
                  <p style={{ fontSize: 14, color: '#666', marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {item.summary}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: '#999' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={14} />
                      {item.publishTime}
                    </span>
                    {isRead(item.id) && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#52c41a' }}>
                        <Check size={14} />
                        已读
                      </span>
                    )}
                  </div>
                </div>
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  )
}

export default UserAnnouncements
