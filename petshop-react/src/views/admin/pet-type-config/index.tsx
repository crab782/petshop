import { useEffect, useMemo, useState , useRef } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/AlertDialog'
import { DataPagination } from '@/components/business/DataPagination'
import styles from './index.module.css'

interface PetType {
  id: number
  name: string
  code?: string
  icon?: string
  category: 'cat' | 'dog' | 'exotic' | 'bird' | 'aquatic' | 'other'
  categoryLabel?: string
  description?: string
  specialRequirements?: string
  sortOrder: number
  enabled: boolean
  createTime?: string
}

type PetTypeForm = Partial<PetType>

const initialForm: PetTypeForm = {
  name: '',
  code: '',
  icon: '',
  category: 'dog',
  description: '',
  specialRequirements: '',
  sortOrder: 0,
  enabled: true,
}

const categoryOptions = [
  { value: 'cat', label: '猫' },
  { value: 'dog', label: '狗' },
  { value: 'exotic', label: '异宠' },
  { value: 'bird', label: '鸟类' },
  { value: 'aquatic', label: '水族' },
  { value: 'other', label: '其他' },
]

const getCategoryLabel = (category: string) =>
  categoryOptions.find((option) => option.value === category)?.label || category

const getCategoryBadgeClass = (category: string) =>
  category === 'cat'
    ? 'bg-gray-100 text-gray-700 hover:bg-gray-100'
    : category === 'dog'
      ? 'bg-blue-100 text-blue-700 hover:bg-blue-100'
      : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100'

function filterPetTypes(
  source: PetType[],
  query: string,
  category: string,
  enabled: string
): PetType[] {
  let result = source
  if (query) {
    const keyword = query.toLowerCase()
    result = result.filter(
      (type) =>
        type.name.toLowerCase().includes(keyword) ||
        (type.description && type.description.toLowerCase().includes(keyword)) ||
        (type.specialRequirements && type.specialRequirements.toLowerCase().includes(keyword))
    )
  }
  if (category) result = result.filter((type) => type.category === category)
  if (enabled !== '') result = result.filter((type) => type.enabled === (enabled === 'true'))
  return result
}

/** 对应 Vue views/admin/pet-type-config/index.vue：宠物类型配置列表 */
const PetTypeConfig = () => {
  const [loading, setLoading] = useState(false)
  const [petTypes, setPetTypes] = useState<PetType[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [enabledFilter, setEnabledFilter] = useState('')
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState<PetTypeForm>(initialForm)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [deleteTarget, setDeleteTarget] = useState<PetType | null>(null)

  const loadPetTypes = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/pet-types')
      if (!response.ok) throw new Error('获取宠物类型列表失败')
      const data = await response.json()
      const list: PetType[] = data.map((type: any) => ({
        id: type.id,
        name: type.name,
        code: type.code,
        icon: type.icon,
        category: type.category,
        categoryLabel: getCategoryLabel(type.category),
        description: type.description,
        specialRequirements: type.specialRequirements,
        sortOrder: type.sortOrder,
        enabled: type.enabled,
        createTime: type.createdAt ? new Date(type.createdAt).toLocaleString('zh-CN') : '',
      }))
      setPetTypes(list)
      setPagination((prev) => ({
        ...prev,
        total: filterPetTypes(list, searchQuery, categoryFilter, enabledFilter).length,
        current: 1,
      }))
    } catch (error) {
      toast.error('加载宠物类型列表失败')
      console.error('Error loading pet types:', error)
    } finally {
      setLoading(false)
    }
  }
  const loadPetTypesRef = useRef(loadPetTypes)
  loadPetTypesRef.current = loadPetTypes

  useEffect(() => {
    void loadPetTypesRef.current()
  }, [])

  const filteredPetTypes = useMemo(
    () => filterPetTypes(petTypes, searchQuery, categoryFilter, enabledFilter),
    [petTypes, searchQuery, categoryFilter, enabledFilter]
  )

  useEffect(() => {
    setPagination((prev) => ({ ...prev, total: filteredPetTypes.length }))
  }, [filteredPetTypes])

  const currentPage = pagination.current
  const pageSize = pagination.pageSize
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredPetTypes.slice(start, start + pageSize)
  }, [filteredPetTypes, currentPage, pageSize])

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1 }))
  }

  const handleReset = () => {
    setSearchQuery('')
    setCategoryFilter('')
    setEnabledFilter('')
    setPagination((prev) => ({ ...prev, current: 1 }))
  }

  const handleSelectionChange = (ids: number[]) => {
    setSelectedIds(ids)
  }

  const handleAdd = () => {
    setEditMode(false)
    setFormData(initialForm)
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleEdit = (row: PetType) => {
    setEditMode(true)
    setFormData({
      id: row.id,
      name: row.name,
      code: row.code || '',
      icon: row.icon || '',
      category: row.category,
      description: row.description || '',
      specialRequirements: row.specialRequirements || '',
      sortOrder: row.sortOrder,
      enabled: row.enabled,
    })
    setFormErrors({})
    setDialogVisible(true)
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    if (!formData.name) errors.name = '请输入类型名称'
    else if (formData.name.length < 1 || formData.name.length > 100)
      errors.name = '长度在 1 到 100 个字符'
    if (!formData.category) errors.category = '请选择宠物类型'
    if (formData.sortOrder === undefined || formData.sortOrder === null)
      errors.sortOrder = '请输入排序值'
    else if (Number.isNaN(Number(formData.sortOrder))) errors.sortOrder = '排序值必须为数字'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const url = editMode ? `/api/admin/pet-types/${formData.id}` : '/api/admin/pet-types'
      const response = await fetch(url, {
        method: editMode ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!response.ok) throw new Error(editMode ? '更新失败' : '创建失败')
      toast.success(editMode ? '更新成功' : '创建成功')
      setDialogVisible(false)
      void loadPetTypesRef.current()
    } catch (error) {
      toast.error(editMode ? '更新失败' : '创建失败')
      console.error('Error saving pet type:', error)
    }
  }

  const handleDelete = async (row: PetType) => {
    setDeleteTarget(null)
    try {
      const response = await fetch(`/api/admin/pet-types/${row.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('删除失败')
      toast.success('删除成功')
      void loadPetTypesRef.current()
    } catch (error) {
      toast.error('删除失败')
      console.error('Error deleting pet type:', error)
    }
  }

  const handleToggleEnabled = async (row: PetType) => {
    try {
      const response = await fetch(`/api/admin/pet-types/${row.id}/toggle`, { method: 'PUT' })
      if (!response.ok) throw new Error('状态更新失败')
      toast.success('状态更新成功')
      void loadPetTypesRef.current()
    } catch (error) {
      toast.error('状态更新失败')
      console.error('Error toggling pet type:', error)
    }
  }

  const allSelected = pageRows.length > 0 && pageRows.every((row) => selectedIds.includes(row.id))
  const toggleSelectAll = (checked: boolean) => {
    const pageIds = pageRows.map((row) => row.id)
    if (checked) setSelectedIds(Array.from(new Set([...selectedIds, ...pageIds])))
    else setSelectedIds(selectedIds.filter((id) => !pageIds.includes(id)))
  }
  const toggleSelectRow = (id: number, checked: boolean) => {
    setSelectedIds(checked ? Array.from(new Set([...selectedIds, id])) : selectedIds.filter((item) => item !== id))
  }

  return (
    <div className={styles.container}>
      <div className="px-5 pt-4">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/admin/dashboard" className="hover:text-primary">首页</Link>
          <span>/</span>
          <span>宠物类型配置</span>
        </nav>
      </div>

      <Card className={`${styles.searchCard} transition-shadow hover:shadow-md`}>
        <CardContent className="p-5">
          <div className={styles.searchForm}>
            <div className={styles.formItem}>
              <label className={styles.formLabel}>关键词搜索</label>
              <div className="relative w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  aria-label="关键词搜索"
                  className="pl-9"
                  placeholder="请输入类型名称或描述"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            <div className={styles.formItem}>
              <label className={styles.formLabel}>宠物类型</label>
              <Select
                value={categoryFilter || 'all'}
                onValueChange={(value) => setCategoryFilter(value === 'all' ? '' : value)}
              >
                <SelectTrigger className="w-[150px]" aria-label="宠物类型">
                  <SelectValue placeholder="全部类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {categoryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className={styles.formItem}>
              <label className={styles.formLabel}>状态筛选</label>
              <Select
                value={enabledFilter || 'all'}
                onValueChange={(value) => setEnabledFilter(value === 'all' ? '' : value)}
              >
                <SelectTrigger className="w-[150px]" aria-label="状态筛选">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="true">启用</SelectItem>
                  <SelectItem value="false">禁用</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" onClick={handleSearch}>
                <Search className="h-4 w-4 mr-1" />
                搜索
              </Button>
              <Button type="button" variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-1" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className={`${styles.tableCard} transition-shadow hover:shadow-md`}>
        <CardContent className="p-5">
          <div className={styles.batchActions}>
            <Button type="button" size="sm" onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-1" />
              添加类型
            </Button>
          </div>

          <div className="relative">
            {loading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/70">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[55px]">
                    <Checkbox
                      aria-label="全选"
                      checked={allSelected}
                      onCheckedChange={(checked) => toggleSelectAll(checked === true)}
                    />
                  </TableHead>
                  <TableHead className="w-[80px]">类型 ID</TableHead>
                  <TableHead className="min-w-[120px]">类型名称</TableHead>
                  <TableHead className="w-[120px]">类型编码</TableHead>
                  <TableHead className="w-[100px]">图标</TableHead>
                  <TableHead className="w-[100px]">宠物分类</TableHead>
                  <TableHead className="w-[80px]">排序</TableHead>
                  <TableHead className="min-w-[200px]">特殊要求</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[180px]">创建时间</TableHead>
                  <TableHead className="w-[260px] text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((row) => (
                  <TableRow key={row.id} className="even:bg-muted/30">
                    <TableCell>
                      <Checkbox
                        aria-label={`选择 ${row.name}`}
                        checked={selectedIds.includes(row.id)}
                        onCheckedChange={(checked) => toggleSelectRow(row.id, checked === true)}
                      />
                    </TableCell>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.code}</TableCell>
                    <TableCell>{row.icon || '-'}</TableCell>
                    <TableCell>
                      <Badge className={getCategoryBadgeClass(row.category)}>
                        {row.categoryLabel || row.category}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.sortOrder}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={row.specialRequirements}>
                      {row.specialRequirements}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.enabled
                            ? 'bg-green-100 text-green-700 hover:bg-green-100'
                            : 'bg-red-100 text-red-700 hover:bg-red-100'
                        }
                      >
                        {row.enabled ? '启用' : '禁用'}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.createTime}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button type="button" size="sm" onClick={() => handleEdit(row)}>
                          <Edit className="h-3.5 w-3.5 mr-1" />
                          编辑
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={
                            row.enabled
                              ? 'text-yellow-600 border-yellow-300 hover:text-yellow-700'
                              : 'text-green-600 border-green-300 hover:text-green-700'
                          }
                          onClick={() => handleToggleEnabled(row)}
                        >
                          {row.enabled ? '禁用' : '启用'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteTarget(row)}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {pageRows.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                      暂无数据
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <DataPagination
            className={styles.paginationWrapper}
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            showSizeChanger
            showTotal
            showJumper
            onPageChange={(page) => setPagination((prev) => ({ ...prev, current: page }))}
            onSizeChange={(size) => setPagination((prev) => ({ ...prev, pageSize: size, current: 1 }))}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editMode ? '编辑类型' : '添加类型'}</DialogTitle>
          </DialogHeader>
          <div className={styles.dialogForm}>
            {[
              { key: 'name', label: '类型名称', placeholder: '请输入类型名称', type: 'text' },
              { key: 'code', label: '类型编码', placeholder: '请输入类型编码（可选）', type: 'text' },
              { key: 'icon', label: '图标', placeholder: '请输入图标名称（如：User, Home 等）', type: 'text' },
            ].map((field) => (
              <div key={field.key} className={styles.dialogRow}>
                <label className={styles.dialogLabel}>{field.label}</label>
                <div className={styles.dialogContent}>
                  <Input
                    aria-label={field.label}
                    placeholder={field.placeholder}
                    value={String(formData[field.key as keyof PetTypeForm] ?? '')}
                    onChange={(event) => {
                      setFormData((prev) => ({ ...prev, [field.key]: event.target.value }))
                      setFormErrors((prev) => ({ ...prev, [field.key]: '' }))
                    }}
                  />
                  {formErrors[field.key] && <p className={styles.fieldError}>{formErrors[field.key]}</p>}
                </div>
              </div>
            ))}

            <div className={styles.dialogRow}>
              <label className={styles.dialogLabel}>宠物分类</label>
              <div className={styles.dialogContent}>
                <Select
                  value={formData.category || 'dog'}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, category: value as PetType['category'] }))
                    setFormErrors((prev) => ({ ...prev, category: '' }))
                  }}
                >
                  <SelectTrigger aria-label="宠物分类">
                    <SelectValue placeholder="请选择宠物分类" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.category && <p className={styles.fieldError}>{formErrors.category}</p>}
              </div>
            </div>

            <div className={styles.dialogRow}>
              <label className={styles.dialogLabel}>排序</label>
              <div className={styles.dialogContent}>
                <Input
                  aria-label="排序"
                  type="number"
                  min={0}
                  max={999}
                  value={formData.sortOrder ?? 0}
                  onChange={(event) => {
                    setFormData((prev) => ({ ...prev, sortOrder: Number(event.target.value) }))
                    setFormErrors((prev) => ({ ...prev, sortOrder: '' }))
                  }}
                />
                {formErrors.sortOrder && <p className={styles.fieldError}>{formErrors.sortOrder}</p>}
              </div>
            </div>

            <div className={styles.dialogRow}>
              <label className={styles.dialogLabel}>描述</label>
              <div className={styles.dialogContent}>
                <textarea
                  aria-label="描述"
                  rows={3}
                  placeholder="请输入类型描述"
                  value={formData.description || ''}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, description: event.target.value }))
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className={styles.dialogRow}>
              <label className={styles.dialogLabel}>特殊要求</label>
              <div className={styles.dialogContent}>
                <textarea
                  aria-label="特殊要求"
                  rows={4}
                  placeholder="请输入特殊要求说明"
                  value={formData.specialRequirements || ''}
                  onChange={(event) =>
                    setFormData((prev) => ({ ...prev, specialRequirements: event.target.value }))
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className={styles.dialogRow}>
              <label className={styles.dialogLabel}>状态</label>
              <div className={styles.dialogContent}>
                <label className="inline-flex items-center gap-2 text-sm">
                  <Checkbox
                    aria-label="启用状态"
                    checked={!!formData.enabled}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({ ...prev, enabled: checked === true }))
                    }
                  />
                  {formData.enabled ? '启用' : '禁用'}
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogVisible(false)}>
              取消
            </Button>
            <Button type="button" onClick={handleSubmit}>
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除确认</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除宠物类型 "{deleteTarget?.name}" 吗？此操作不可恢复！
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTarget && void handleDelete(deleteTarget)}>
              确定
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default PetTypeConfig
