import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, Edit, Trash2, FileText, Send, Archive } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { getDocuments, createDocument, updateDocument, deleteDocument, publishDocument, type Document } from '@/api/oa'

const documentTypes = [
  { value: 'all', label: '全部' },
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '政策' },
  { value: 'report', label: '报告' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'draft', label: '草稿' },
  { value: 'published', label: '已发布' },
  { value: 'archived', label: '已归档' }
]

const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [isEdit, setIsEdit] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [formData, setFormData] = useState({
    title: '',
    type: 'notice' as Document['type'],
    content: '',
    status: 'draft' as Document['status']
  })

  const fetchDocuments = async () => {
    setLoading(true)
    try {
      const res = await getDocuments({
        page: page - 1,
        pageSize,
        type: filterType !== 'all' ? filterType : undefined,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        keyword: searchKeyword || undefined
      })

      if (res && (res as any).data && (res as any).data.list) {
        setDocuments((res as any).data.list)
        setTotal((res as any).data.total || 0)
      } else {
        setDocuments([])
        setTotal(0)
      }
    } catch (error) {
      toast.error('获取文档列表失败')
      setDocuments([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }
  const fetchDocumentsRef = useRef(fetchDocuments)
  fetchDocumentsRef.current = fetchDocuments

  useEffect(() => {
    fetchDocumentsRef.current()
  }, [page, pageSize, fetchDocumentsRef])

  const filteredDocuments = useMemo(() => {
    let result = documents

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(item =>
        item.title.toLowerCase().includes(keyword) ||
        (item.content && item.content.toLowerCase().includes(keyword))
      )
    }

    if (filterType !== 'all') {
      result = result.filter(item => item.type === filterType)
    }

    if (filterStatus !== 'all') {
      result = result.filter(item => item.status === filterStatus)
    }

    return result
  }, [documents, searchKeyword, filterType, filterStatus])

  const paginatedDocuments = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredDocuments.slice(start, end)
  }, [filteredDocuments, page, pageSize])

  const handleCreate = () => {
    setIsEdit(false)
    setEditingId(null)
    setFormData({ title: '', type: 'notice', content: '', status: 'draft' })
    setDialogVisible(true)
  }

  const handleEdit = (row: Document) => {
    setIsEdit(true)
    setEditingId(row.id)
    setFormData({
      title: row.title,
      type: row.type,
      content: row.content || '',
      status: row.status
    })
    setDialogVisible(true)
  }

  const handleSave = async () => {
    if (!formData.title) {
      toast.error('请输入文档标题')
      return
    }

    setLoading(true)
    try {
      if (isEdit && editingId) {
        await updateDocument(editingId, formData)
        toast.success('文档更新成功')
      } else {
        await createDocument({
          ...formData,
          publisherId: 1,
          publisherName: '当前用户'
        })
        toast.success('文档创建成功')
      }
      setDialogVisible(false)
      fetchDocuments()
    } catch (error) {
      toast.error(isEdit ? '更新文档失败' : '创建文档失败')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = (row: Document) => {
    setSelectedDocument(row)
    setDetailVisible(true)
  }

  const handleDelete = async (row: Document) => {
    if (!confirm(`确定要删除文档"${row.title}"吗？`)) return

    try {
      await deleteDocument(row.id)
      toast.success('删除成功')
      fetchDocuments()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handlePublish = async (row: Document) => {
    try {
      await publishDocument(row.id)
      toast.success('发布成功')
      fetchDocuments()
    } catch (error) {
      toast.error('发布失败')
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setFilterType('all')
    setFilterStatus('all')
    setPage(1)
    fetchDocuments()
  }

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      draft: 'secondary',
      published: 'default',
      archived: 'outline'
    }
    return map[status] || 'secondary'
  }

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      draft: '草稿',
      published: '已发布',
      archived: '已归档'
    }
    return map[status] || status
  }

  const getTypeText = (type: string) => {
    return documentTypes.find(t => t.value === type)?.label || type
  }

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleString('zh-CN')
  }

  const stats = useMemo(() => {
    const draft = documents.filter(d => d.status === 'draft').length
    const published = documents.filter(d => d.status === 'published').length
    const archived = documents.filter(d => d.status === 'archived').length
    const totalRead = documents.reduce((sum, d) => sum + d.readCount, 0)

    return { draft, published, archived, total: documents.length, totalRead }
  }, [documents])

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-gray-500">总文档数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <Edit className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.draft}</div>
                <div className="text-sm text-gray-500">草稿</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Send className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.published}</div>
                <div className="text-sm text-gray-500">已发布</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Eye className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalRead}</div>
                <div className="text-sm text-gray-500">总阅读量</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>文档管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={handleCreate}>
                <Plus className="w-4 h-4 mr-2" />
                新建文档
              </Button>
              <Button variant="outline" onClick={fetchDocuments}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索文档标题/内容" className="w-48" onKeyDown={(e) => e.key === 'Enter' && fetchDocuments()} />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="文档类型" />
              </SelectTrigger>
              <SelectContent>
                {documentTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="文档状态" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(status => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">文档标题</TableHead>
                  <TableHead className="w-24">文档类型</TableHead>
                  <TableHead className="w-24">发布人</TableHead>
                  <TableHead className="w-20">阅读量</TableHead>
                  <TableHead className="w-36">发布时间</TableHead>
                  <TableHead className="w-24">状态</TableHead>
                  <TableHead className="w-40">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedDocuments.map(row => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{getTypeText(row.type)}</Badge>
                    </TableCell>
                    <TableCell>{row.publisherName}</TableCell>
                    <TableCell>{row.readCount}</TableCell>
                    <TableCell>{row.publishedAt ? formatDate(row.publishedAt) : '-'}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(row)}>
                          <Eye className="w-4 h-4 mr-1" />
                          查看
                        </Button>
                        {row.status === 'draft' && (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(row)}>
                              <Edit className="w-4 h-4 mr-1" />
                              编辑
                            </Button>
                            <Button variant="ghost" size="sm" className="text-green-600" onClick={() => handlePublish(row)}>
                              <Send className="w-4 h-4 mr-1" />
                              发布
                            </Button>
                          </>
                        )}
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(row)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedDocuments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无文档数据</TableCell>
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

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑文档' : '新建文档'}</DialogTitle>
            <DialogDescription>请填写文档信息</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>文档标题</Label>
              <Input value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} placeholder="请输入文档标题" />
            </div>
            <div className="space-y-2">
              <Label>文档类型</Label>
              <Select value={formData.type} onValueChange={(v) => setFormData(prev => ({ ...prev, type: v as Document['type'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {documentTypes.filter(t => t.value !== 'all').map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>文档内容</Label>
              <textarea value={formData.content} onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))} placeholder="请输入文档内容" rows={8} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button variant="outline" onClick={() => { setFormData(prev => ({ ...prev, status: 'draft' })); handleSave(); }}>保存草稿</Button>
            <Button disabled={loading} onClick={() => { setFormData(prev => ({ ...prev, status: 'published' })); handleSave(); }}>发布</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailVisible} onOpenChange={setDetailVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{selectedDocument?.title}</DialogTitle>
          </DialogHeader>
          {selectedDocument && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>类型: {getTypeText(selectedDocument.type)}</span>
                <span>发布人: {selectedDocument.publisherName}</span>
                <span>阅读量: {selectedDocument.readCount}</span>
              </div>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{selectedDocument.content || '暂无内容'}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DocumentsPage
