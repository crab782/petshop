import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, PawPrint, Inbox, Loader2, FileText } from 'lucide-react'
import { getUserPets, deletePet, type Pet } from '@/api/user'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import DataPagination from '@/components/business/DataPagination'

const PAGE_SIZE = 8

export default function UserPetsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [pets, setPets] = useState<Pet[]>([])
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState<Pet | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadPets = async () => {
    setLoading(true)
    try {
      const res = await getUserPets()
      setPets(Array.isArray(res) ? res : [])
    } catch {
      toast.error('宠物列表加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadPets()
  }, [])

  const pagedPets = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return pets.slice(start, start + PAGE_SIZE)
  }, [pets, page])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deletePet(deleteTarget.id)
      toast.success('宠物已删除')
      setDeleteTarget(null)
      if (pagedPets.length === 1 && page > 1) setPage(page - 1)
      void loadPets()
    } catch {
      toast.error('删除宠物失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="max-w-[1100px] mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 m-0">我的宠物</h1>
          <p className="text-sm text-gray-500 mt-1">管理宠物档案，便于预约服务与健康记录</p>
        </div>
        <Button onClick={() => navigate('/user/pets/add')}>
          <Plus className="w-4 h-4 mr-1" />添加宠物
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : pets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <PawPrint className="w-12 h-12 mb-3 opacity-40" />
            <div>还没有宠物档案</div>
            <Button className="mt-4" onClick={() => navigate('/user/pets/add')}>
              添加第一只宠物
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pagedPets.map((pet) => (
              <Card key={pet.id}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center shrink-0">
                      {pet.avatar ? (
                        <img src={pet.avatar} alt={pet.name} className="w-full h-full object-cover" />
                      ) : (
                        <PawPrint className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-800 truncate">{pet.name}</div>
                      <div className="text-xs text-gray-500 truncate">
                        {pet.type || '未知'} {pet.breed ? `· ${pet.breed}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3 text-xs">
                    {pet.age != null && <Badge variant="secondary">{pet.age} 岁</Badge>}
                    {pet.gender && <Badge variant="outline">{pet.gender}</Badge>}
                    {pet.weight != null && <Badge variant="outline">{pet.weight} kg</Badge>}
                  </div>
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2 min-h-[32px]">
                    {pet.description || pet.healthCondition || '暂无备注'}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => navigate(`/user/pets/edit/${pet.id}`)}>
                      <Pencil className="w-3 h-3 mr-1" />编辑
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/user/medical-record?petId=${pet.id}`)}
                      title="健康记录"
                    >
                      <FileText className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setDeleteTarget(pet)} title="删除">
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {pets.length > PAGE_SIZE && (
            <div className="flex justify-center">
              <DataPagination
                currentPage={page}
                pageSize={PAGE_SIZE}
                total={pets.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>删除宠物</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            确认删除宠物「{deleteTarget?.name}」吗？删除后相关的预约记录可能受到影响。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? '删除中...' : '确认删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
