import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, Trash2, Download, FileText, Image, Video, Music, File, Lock, Globe, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { getMaterials, deleteMaterial, updateMaterialPermission, type Material } from '@/api/oa'

const categoryOptions = [
  { value: 'all', label: '全部' },
  { value: 'document', label: '文档' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'other', label: '其他' }
]

const permissionOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'private', label: '私有' }
]

const MaterialsPage: React.FC = () => {
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null)
  const [permissionDialogVisible, setPermissionDialogVisible] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null)

  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [newPermission, setNewPermission] = useState<string>('public')

  const fetchMaterials = async () => {
    setLoading(true)
    try {
      const res = await getMaterials({
        page: page - 1,
        pageSize,
        category: filterCategory !== 'all' ? filterCategory : undefined,
        keyword: searchKeyword || undefined
      })

      if (res && (res as any).data && (res as any).data.list) {
        setMaterials((res as any).data.list)
        setTotal((res as any).data.total || 0)
      } else {
        setMaterials([])
        setTotal(0)
      }
    } catch (error) {
      toast.error('获取资料列表失败')
      setMaterials([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }
  const fetchMaterialsRef = useRef(fetchMaterials)
  fetchMaterialsRef.current = fetchMaterials

  useEffect(() => {
    fetchMaterialsRef.current()
  }, [page, pageSize, fetchMaterialsRef])

  const filteredMaterials = useMemo(() => {
    let result = materials

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(item =>
        item.title.toLowerCase().includes(keyword)
      )
    }

    if (filterCategory !== 'all') {
      result = result.filter(item => item.category === filterCategory)
    }

    return result
  }, [materials, searchKeyword, filterCategory])

  const paginatedMaterials = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredMaterials.slice(start, end)
  }, [filteredMaterials, page, pageSize])

  const handleViewDetail = (row: Material) => {
    setSelectedMaterial(row)
    setDetailVisible(true)
  }

  const handleDelete = async (row: Material) => {
    if (!confirm(`确定要删除资料"${row.title}"吗？`)) return

    try {
      await deleteMaterial(row.id)
      toast.success('删除成功')
      fetchMaterials()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleDownload = async (row: Material) => {
    try {
      toast.success('开始下载...')
    } catch (error) {
      toast.error('下载失败')
    }
  }

  const handleEditPermission = (row: Material) => {
    setEditingMaterial(row)
    setNewPermission(row.permission)
    setPermissionDialogVisible(true)
  }

  const handleSavePermission = async () => {
    if (!editingMaterial) return

    try {
      await updateMaterialPermission(editingMaterial.id, newPermission)
      toast.success('权限更新成功')
      setPermissionDialogVisible(false)
      fetchMaterials()
    } catch (error) {
      toast.error('权限更新失败')
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setFilterCategory('all')
    setPage(1)
    fetchMaterials()
  }

  const getCategoryIcon = (category: string) => {
    const map: Record<string, React.ReactNode> = {
      document: <FileText className="w-5 h-5" />,
      image: <Image className="w-5 h-5" />,
      video: <Video className="w-5 h-5" />,
      audio: <Music className="w-5 h-5" />,
      other: <File className="w-5 h-5" />
    }
    return map[category] || <File className="w-5 h-5" />
  }

  const getCategoryText = (category: string) => {
    return categoryOptions.find(c => c.value === category)?.label || category
  }

  const getPermissionIcon = (permission: string) => {
    const map: Record<string, React.ReactNode> = {
      public: <Globe className="w-4 h-4" />,
      internal: <Users className="w-4 h-4" />,
      private: <Lock className="w-4 h-4" />
    }
    return map[permission]
  }

  const getPermissionText = (permission: string) => {
    return permissionOptions.find(p => p.value === permission)?.label || permission
  }

  const getPermissionVariant = (permission: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      public: 'default',
      internal: 'outline',
      private: 'secondary'
    }
    return map[permission] || 'secondary'
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
  }

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('zh-CN')
  }

  const stats = useMemo(() => {
    const documents = materials.filter(m => m.category === 'document').length
    const images = materials.filter(m => m.category === 'image').length
    const videos = materials.filter(m => m.category === 'video').length
    const totalSize = materials.reduce((sum, m) => sum + m.fileSize, 0)
    const totalDownloads = materials.reduce((sum, m) => sum + m.downloadCount, 0)

    return { documents, images, videos, total: materials.length, totalSize, totalDownloads }
  }, [materials])

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <File className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-gray-500">总资料数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.documents}</div>
                <div className="text-sm text-gray-500">文档</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Image className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.images}</div>
                <div className="text-sm text-gray-500">图片</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Video className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.videos}</div>
                <div className="text-sm text-gray-500">视频</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <Download className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalDownloads}</div>
                <div className="text-sm text-gray-500">总下载量</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>资料管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                上传资料
              </Button>
              <Button variant="outline" onClick={fetchMaterials}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索资料标题" className="w-48" onKeyDown={(e) => e.key === 'Enter' && fetchMaterials()} />
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="资料类型" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map(category => (
                  <SelectItem key={category.value} value={category.value}>{category.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">资料名称</TableHead>
                  <TableHead className="w-24">类型</TableHead>
                  <TableHead className="w-24">大小</TableHead>
                  <TableHead className="w-24">上传者</TableHead>
                  <TableHead className="w-20">下载量</TableHead>
                  <TableHead className="w-24">权限</TableHead>
                  <TableHead className="w-28">上传时间</TableHead>
                  <TableHead className="w-44">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedMaterials.map(row => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center">
                          {getCategoryIcon(row.category)}
                        </div>
                        <span className="truncate">{row.title}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{getCategoryText(row.category)}</Badge>
                    </TableCell>
                    <TableCell>{formatFileSize(row.fileSize)}</TableCell>
                    <TableCell>{row.uploaderName}</TableCell>
                    <TableCell>{row.downloadCount}</TableCell>
                    <TableCell>
                      <Badge variant={getPermissionVariant(row.permission)} className="flex items-center gap-1 w-fit">
                        {getPermissionIcon(row.permission)}
                        {getPermissionText(row.permission)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(row.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(row)}>
                          <Eye className="w-4 h-4 mr-1" />
                          详情
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDownload(row)}>
                          <Download className="w-4 h-4 mr-1" />
                          下载
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEditPermission(row)}>
                          <Lock className="w-4 h-4 mr-1" />
                          权限
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(row)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedMaterials.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无资料数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {total} 条记录</div>
            <div className="flex items-center gap-2">
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10条/页</SelectItem>
                  <SelectItem value="20">20条/页</SelectItem>
                  <SelectItem value="50">50条/页</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                上一页
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailVisible} onOpenChange={setDetailVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{selectedMaterial?.title}</DialogTitle>
          </DialogHeader>
          {selectedMaterial && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">类型</Label>
                  <p><Badge variant="outline">{getCategoryText(selectedMaterial.category)}</Badge></p>
                </div>
                <div>
                  <Label className="text-gray-500">大小</Label>
                  <p className="font-medium">{formatFileSize(selectedMaterial.fileSize)}</p>
                </div>
                <div>
                  <Label className="text-gray-500">上传者</Label>
                  <p className="font-medium">{selectedMaterial.uploaderName}</p>
                </div>
                <div>
                  <Label className="text-gray-500">下载量</Label>
                  <p className="font-medium">{selectedMaterial.downloadCount}</p>
                </div>
                <div>
                  <Label className="text-gray-500">权限</Label>
                  <p><Badge variant={getPermissionVariant(selectedMaterial.permission)}>{getPermissionText(selectedMaterial.permission)}</Badge></p>
                </div>
                <div>
                  <Label className="text-gray-500">上传时间</Label>
                  <p className="font-medium">{formatDate(selectedMaterial.createdAt)}</p>
                </div>
              </div>
              {selectedMaterial.filePath && (
                <div>
                  <Label className="text-gray-500">文件路径</Label>
                  <p className="font-mono text-sm bg-gray-50 p-2 rounded mt-1">{selectedMaterial.filePath}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailVisible(false)}>关闭</Button>
            <Button onClick={() => selectedMaterial && handleDownload(selectedMaterial)}>
              <Download className="w-4 h-4 mr-2" />
              下载
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={permissionDialogVisible} onOpenChange={setPermissionDialogVisible}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>修改权限</DialogTitle>
            <DialogDescription>选择资料的访问权限</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select value={newPermission} onValueChange={setNewPermission}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {permissionOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      {getPermissionIcon(option.value)}
                      {option.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPermissionDialogVisible(false)}>取消</Button>
            <Button onClick={handleSavePermission}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MaterialsPage
