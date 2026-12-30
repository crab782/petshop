import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Heart, Inbox, Loader2, MapPin, Search } from 'lucide-react'
import { getAdoptionPets, type AdoptionPet } from '@/api/adoption'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'

const statusLabels: Record<string, string> = {
  available: '待领养',
  pending: '审核中',
  adopted: '已领养',
  offline: '已下架',
}

const statusVariants: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  available: 'success',
  pending: 'warning',
  adopted: 'default',
  offline: 'secondary',
}

const typeLabels: Record<string, string> = {
  cat: '猫',
  dog: '狗',
  other: '其他',
}

const genderLabels: Record<string, string> = {
  male: '公',
  female: '母',
}

const parsePage = (raw: unknown): { list: AdoptionPet[]; total: number } => {
  if (Array.isArray(raw)) return { list: raw as AdoptionPet[], total: raw.length }
  const source = raw as { data?: unknown; records?: unknown; total?: unknown } | null
  const list = Array.isArray(source?.data)
    ? (source.data as AdoptionPet[])
    : Array.isArray(source?.records)
      ? (source.records as AdoptionPet[])
      : []
  return { list, total: Number(source?.total) || list.length }
}

const AdoptionListPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [pets, setPets] = useState<AdoptionPet[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [keyword, setKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [genderFilter, setGenderFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('available')

  const loadPets = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAdoptionPets({
        keyword: keyword.trim() || undefined,
        type: typeFilter === 'all' ? undefined : typeFilter,
        gender: genderFilter === 'all' ? undefined : genderFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
        page,
        pageSize,
      })
      const parsed = parsePage(res)
      setPets(parsed.list)
      setTotal(parsed.total)
    } catch {
      toast.error('加载领养宠物失败')
      setPets([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [keyword, typeFilter, genderFilter, statusFilter, page, pageSize])

  useEffect(() => {
    void loadPets()
  }, [loadPets])

  const resetFilters = () => {
    setKeyword('')
    setTypeFilter('all')
    setGenderFilter('all')
    setStatusFilter('available')
    setPage(1)
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="返回"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <Heart className="h-6 w-6 text-rose-500" />
                宠物领养
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">给等待领养的小动物一个家</p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user')}>
            返回个人中心
          </Button>
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center gap-3 p-4">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value)
                  setPage(1)
                }}
                placeholder="搜索名称、品种"
                className="pl-9"
                aria-label="搜索领养宠物"
              />
            </div>
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32" aria-label="宠物类型">
                <SelectValue placeholder="宠物类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="cat">猫</SelectItem>
                <SelectItem value="dog">狗</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
            <Select value={genderFilter} onValueChange={(v) => { setGenderFilter(v); setPage(1) }}>
              <SelectTrigger className="w-28" aria-label="性别">
                <SelectValue placeholder="性别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部性别</SelectItem>
                <SelectItem value="male">公</SelectItem>
                <SelectItem value="female">母</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32" aria-label="领养状态">
                <SelectValue placeholder="领养状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="available">待领养</SelectItem>
                <SelectItem value="pending">审核中</SelectItem>
                <SelectItem value="adopted">已领养</SelectItem>
                <SelectItem value="offline">已下架</SelectItem>
              </SelectContent>
            </Select>
            <Button type="button" variant="outline" onClick={resetFilters}>
              重置
            </Button>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载中...
          </div>
        ) : pets.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Inbox className="mb-3 h-12 w-12 opacity-30" />
              <p>暂无领养信息</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pets.map((pet) => (
                <Card key={pet.id} className="flex flex-col overflow-hidden">
                  <div className="relative h-44 w-full bg-muted">
                    {pet.image || pet.images?.[0] ? (
                      <img
                        src={pet.image || pet.images?.[0]}
                        alt={pet.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">
                        {pet.type === 'cat' ? '🐱' : pet.type === 'dog' ? '🐶' : '🐾'}
                      </div>
                    )}
                    <Badge
                      variant={statusVariants[pet.status] || 'secondary'}
                      className="absolute left-2 top-2"
                    >
                      {statusLabels[pet.status] || pet.status || '-'}
                    </Badge>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between text-base">
                      <span>{pet.name}</span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {genderLabels[pet.gender] || pet.gender || '-'}
                      </span>
                    </CardTitle>
                    <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                      <span>{typeLabels[pet.type] || pet.type || '-'}</span>
                      {pet.breed && <span>· {pet.breed}</span>}
                      {pet.age !== undefined && pet.age !== null && <span>· {pet.age}岁</span>}
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-2 text-sm">
                    {pet.location && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{pet.location}</span>
                      </div>
                    )}
                    <p className="line-clamp-2 text-muted-foreground">
                      {pet.description || '暂无介绍'}
                    </p>
                    <div className="mt-auto flex gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => navigate(`/user/adoption/${pet.id}`)}
                      >
                        查看详情
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="flex-1"
                        disabled={pet.status !== 'available'}
                        onClick={() => navigate(`/user/adoption-apply?petId=${pet.id}`)}
                      >
                        申请领养
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              pageSizes={[12, 24, 36, 48]}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default AdoptionListPage
