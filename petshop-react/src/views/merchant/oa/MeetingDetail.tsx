import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Calendar, MapPin, Users, FileText, Clock } from 'lucide-react'
import { getMeetingDetail, type Meeting } from '@/api/merchant/oa/meeting'
import { toast } from 'sonner'

const statusMap: Record<string, string> = {
  pending: '待开始',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消'
}

const MeetingDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [meeting, setMeeting] = useState<Meeting | null>(null)

  const id = searchParams.get('id')

  const loadDetail = useCallback(async () => {
    if (!id) {
      toast.error('会议 ID 不能为空')
      navigate(-1)
      return
    }

    setLoading(true)
    try {
      const data = await getMeetingDetail(Number(id))
      setMeeting(data)
    } catch (error) {
      console.error('获取会议详情失败:', error)
      toast.error('获取会议详情失败')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  const goBack = () => {
    navigate(-1)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN')
  }

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!meeting) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            未找到会议信息
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={goBack} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
            <h2 className="text-xl font-semibold flex-1">会议详情</h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 会议主题 */}
          <div className="border-b pb-4">
            <h3 className="text-2xl font-bold mb-2">{meeting.theme}</h3>
            <Badge variant={meeting.status === 'completed' ? 'default' : 'outline'}>
              {statusMap[meeting.status] || meeting.status}
            </Badge>
          </div>

          {/* 基本信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">会议时间</div>
                <div className="text-sm mt-1">
                  {formatDate(meeting.startTime)}
                </div>
                {meeting.endTime && (
                  <div className="text-xs text-muted-foreground">
                    至 {formatDate(meeting.endTime)}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">会议地点</div>
                <div className="text-sm mt-1">{meeting.location || '未指定'}</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <Users className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">主持人</div>
                <div className="text-sm mt-1">{meeting.hostName || '未指定'}</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">预计时长</div>
                <div className="text-sm mt-1">
                  {meeting.duration ? `${meeting.duration} 分钟` : '未指定'}
                </div>
              </div>
            </div>
          </div>

          {/* 会议描述 */}
          {meeting.description && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                会议描述
              </CardTitle>
              <div className="prose max-w-none p-4 border rounded-lg bg-muted/30 whitespace-pre-wrap">
                {meeting.description}
              </div>
            </div>
          )}

          {/* 参会人员 */}
          {meeting.participants && meeting.participants.length > 0 && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                参会人员
              </CardTitle>
              <div className="space-y-2">
                {meeting.participants.map((participant, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-md"
                  >
                    <div className="flex items-center gap-3">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{participant.name}</span>
                      {participant.role && (
                        <Badge variant="outline" className="text-xs">
                          {participant.role}
                        </Badge>
                      )}
                    </div>
                    <Badge
                      variant={participant.status === 'confirmed' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {participant.status === 'confirmed' ? '已确认' : '待确认'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 会议纪要 */}
          {meeting.minutes && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                <FileText className="w-5 h-5" />
                会议纪要
              </CardTitle>
              <div className="prose max-w-none p-4 border rounded-lg bg-muted/30 whitespace-pre-wrap">
                {meeting.minutes}
              </div>
            </div>
          )}

          {/* 附件 */}
          {meeting.attachments && meeting.attachments.length > 0 && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                附件
              </CardTitle>
              <div className="space-y-2">
                {meeting.attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-md"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{file}</span>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      下载
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default MeetingDetail
