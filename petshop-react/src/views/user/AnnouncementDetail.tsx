import { useState, useEffect , useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, Button, Badge, Descriptions, message, Spin, Typography, Divider } from 'antd'
import { ArrowLeft, Calendar, User, Eye, Tag } from 'lucide-react'

const { Title, Paragraph } = Typography

interface Announcement {
  id: number
  title: string
  content: string
  publishTime: string
  type?: string
  author?: string
  viewCount?: number
  tags?: string[]
  prevId?: number
  nextId?: number
}

const AnnouncementDetail: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const announcementId = Number(id)
  const hasValidId = Number.isFinite(announcementId) && announcementId > 0
  const [loading, setLoading] = useState(false)
  const [announcement, setAnnouncement] = useState<Announcement | null>(null)

  const fetchAnnouncementRef = useRef<any>(undefined)
  useEffect(() => {
    if (hasValidId) {
      fetchAnnouncementRef.current()
    } else {
      setAnnouncement(null)
      setLoading(false)
    }
  }, [hasValidId, announcementId])

  const fetchAnnouncement = async () => {
    if (!hasValidId) return

    setLoading(true)
    try {
      const response = await fetch(`/api/user/announcements/${announcementId}`)
      const data = await response.json()
      if (data.code === 200 && data.data) {
        setAnnouncement(data.data)
      } else {
        setAnnouncement(null)
      }
    } catch {
      message.error('获取公告详情失败')
    } finally {
      setLoading(false)
    }
  }
  fetchAnnouncementRef.current = fetchAnnouncement

  const handleBack = () => {
    navigate(-1)
  }

  const getTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      'system': 'red',
      'activity': 'green',
      'notice': 'blue',
      'update': 'purple'
    }
    return colorMap[type] || 'default'
  }

  const getTypeLabel = (type: string) => {
    const labelMap: Record<string, string> = {
      'system': '系统公告',
      'activity': '活动公告',
      'notice': '通知公告',
      'update': '更新公告'
    }
    return labelMap[type] || type
  }

  const formatDate = (date: string) => {
    if (!date) return ''
    return new Date(date).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div style={{ padding: 24 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!announcement) {
    return (
      <div style={{ padding: 24 }}>
        <Card>
          <div style={{ textAlign: 'center', padding: 60 }}>
            <p style={{ color: '#999', marginBottom: 16 }}>公告不存在或已被删除</p>
            <Button onClick={handleBack}>返回列表</Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div style={{ padding: 24 }}>
      <Button
        type="link"
        icon={<ArrowLeft size={16} />}
        onClick={handleBack}
        style={{ marginBottom: 16 }}
      >
        返回
      </Button>

      <Card>
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <Title level={2} style={{ margin: 0, flex: 1 }}>{announcement.title}</Title>
            <Badge color={getTypeColor(announcement.type || 'system')} text={getTypeLabel(announcement.type || 'system')} />
          </div>

          <div style={{ display: 'flex', gap: 24, color: '#666', fontSize: 14, flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <User size={16} />
              {announcement.author || '系统管理员'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Calendar size={16} />
              {formatDate(announcement.publishTime)}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Eye size={16} />
              {announcement.viewCount || 0} 次浏览
            </span>
            {announcement.tags && announcement.tags.length > 0 && (
              <span style={{ display: 'flex', gap: 4 }}>
                {announcement.tags.map((tag, index) => (
                  <Badge key={index} color="default" text={tag} />
                ))}
              </span>
            )}
          </div>
        </div>

        <Divider />

        <div style={{ padding: '0 16px' }}>
          <Paragraph style={{ fontSize: 15, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
            {announcement.content}
          </Paragraph>
        </div>

        {(announcement as any).attachments && (announcement as any).attachments.length > 0 && (
          <>
            <Divider />
            <div style={{ padding: '0 16px' }}>
              <Title level={4}>附件下载</Title>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(announcement as any).attachments.map((attachment: any) => (
                  <a
                    key={attachment.id}
                    href={attachment.url}
                    download
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      border: '1px solid #d9d9d9',
                      borderRadius: 6,
                      textDecoration: 'none',
                      color: '#333',
                      transition: 'background-color 0.3s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <span style={{ flex: 1 }}>{attachment.name}</span>
                    <span style={{ fontSize: 13, color: '#999' }}>{attachment.size}</span>
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </Card>

      {(announcement.prevId || announcement.nextId) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
          <Button
            disabled={!announcement.prevId}
            onClick={() => announcement.prevId && navigate(`/user/announcements/${announcement.prevId}`)}
          >
            上一篇
          </Button>
          <Button
            disabled={!announcement.nextId}
            onClick={() => announcement.nextId && navigate(`/user/announcements/${announcement.nextId}`)}
          >
            下一篇
          </Button>
        </div>
      )}
    </div>
  )
}

export default AnnouncementDetail
