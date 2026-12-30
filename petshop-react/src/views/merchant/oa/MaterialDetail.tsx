import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Download, FileText, HardDrive, Eye, Lock } from 'lucide-react'
import { getMaterialDetail, downloadMaterial, type Material } from '@/api/merchant/oa/material'
import { toast } from 'sonner'

const categoryMap: Record<string, string> = {
  document: '文档',
  image: '图片',
  video: '视频',
  audio: '音频',
  other: '其他'
}

const permissionMap: Record<string, string> = {
  public: '公开',
  internal: '内部',
  private: '私有'
}

const MaterialDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [material, setMaterial] = useState<Material | null>(null)

  const id = searchParams.get('id')

  const loadDetail = useCallback(async () => {
    if (!id) {
      toast.error('资料 ID 不能为空')
      navigate(-1)
      return
    }

    setLoading(true)
    try {
      const data = await getMaterialDetail(Number(id))
      setMaterial(data)
    } catch (error) {
      console.error('获取资料详情失败:', error)
      toast.error('获取资料详情失败')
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

  const handleDownload = async () => {
    if (!material) return

    try {
      await downloadMaterial(material.id)
      toast.success('下载成功')
      // 更新本地状态
      setMaterial(prev => prev ? { ...prev, downloadCount: (prev.downloadCount || 0) + 1 } : null)
    } catch (error: any) {
      console.error('下载失败:', error)
      toast.error(error.message || '下载失败')
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN')
  }

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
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

  if (!material) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            未找到资料信息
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
            <h2 className="text-xl font-semibold flex-1">资料详情</h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 文件信息卡片 */}
          <div className="p-6 border rounded-lg bg-muted/50">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-2">{material.title}</h3>
                <p className="text-sm text-muted-foreground">{material.description || '暂无描述'}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Badge variant="outline">{categoryMap[material.category] || material.category}</Badge>
              <Badge variant={material.permission === 'public' ? 'default' : 'secondary'}>
                {permissionMap[material.permission] || material.permission}
              </Badge>
            </div>
          </div>

          {/* 详细信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <HardDrive className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">文件大小</div>
                <div className="text-sm mt-1">{formatFileSize(material.fileSize || 0)}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <Eye className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">下载次数</div>
                <div className="text-sm mt-1">{material.downloadCount || 0} 次</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">上传人</div>
                <div className="text-sm mt-1">{material.uploaderName || material.uploaderId}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <Lock className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">权限</div>
                <div className="text-sm mt-1">{permissionMap[material.permission] || material.permission}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 border rounded-lg col-span-2">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-muted-foreground">上传时间</div>
                <div className="text-sm mt-1">{formatDate(material.createdAt)}</div>
              </div>
            </div>
          </div>

          {/* 下载按钮 */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={goBack}>
              取消
            </Button>
            <Button onClick={handleDownload} className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              下载资料
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default MaterialDetail
