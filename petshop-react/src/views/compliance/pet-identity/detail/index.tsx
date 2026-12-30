import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Edit, FileText, Cpu, AlertTriangle, Plus, Trash2, QrCode } from 'lucide-react'
import {
  getPetIdentityDetail,
  getChipInfo,
  generateArchive,
  registerLost,
  getVaccinationRecords,
  addVaccinationRecord,
  deleteVaccinationRecord,
} from '@/api/compliance/pet-identity'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'

const healthText: Record<string, string> = { healthy: '健康', sick: '患病', recovering: '康复中' }
const healthVariant = (status: string) => (status === 'healthy' ? 'default' : status === 'sick' ? 'destructive' : 'secondary')

const emptyLost = { lostTime: '', lostLocation: '', contactPhone: '', description: '' }
const emptyVaccine = { vaccineName: '', vaccineBatch: '', immunityDate: '', validityPeriod: '', nextImmunityDate: '', veterinaryName: '' }

export default function PetIdentityDetailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id') || ''

  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<any>(null)
  const [chip, setChip] = useState<any>(null)
  const [vaccines, setVaccines] = useState<any[]>([])
  const [lostOpen, setLostOpen] = useState(false)
  const [lostForm, setLostForm] = useState<any>({ ...emptyLost })
  const [lostErrors, setLostErrors] = useState<Record<string, string>>({})
  const [vaccineOpen, setVaccineOpen] = useState(false)
  const [vaccineForm, setVaccineForm] = useState<any>({ ...emptyVaccine })
  const [vaccineErrors, setVaccineErrors] = useState<Record<string, string>>({})

  const loadDetail = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const res: any = await getPetIdentityDetail(id)
      setDetail(res || null)
    } catch {
      toast.error('加载宠物详情失败')
      setDetail(null)
    } finally {
      setLoading(false)
    }
  }, [id])

  const loadRelated = useCallback(async () => {
    if (!id) return
    const [chipRes, vaccineRes] = await Promise.all([
      getChipInfo(id).catch(() => null),
      getVaccinationRecords(id).catch(() => []),
    ])
    setChip(chipRes || null)
    setVaccines(Array.isArray(vaccineRes) ? vaccineRes : vaccineRes?.list ?? vaccineRes?.data ?? [])
  }, [id])

  useEffect(() => { loadDetail() }, [loadDetail])
  useEffect(() => { loadRelated() }, [loadRelated])

  const openLost = () => {
    setLostForm({ ...emptyLost })
    setLostErrors({})
    setLostOpen(true)
  }

  const submitLost = async () => {
    const next: Record<string, string> = {}
    if (!lostForm.lostTime) next.lostTime = '请选择丢失时间'
    if (!lostForm.lostLocation) next.lostLocation = '请输入丢失地点'
    if (!lostForm.contactPhone) next.contactPhone = '请输入联系电话'
    else if (!/^1[3-9]\d{9}$/.test(lostForm.contactPhone)) next.contactPhone = '请输入合法的手机号'
    setLostErrors(next)
    if (Object.keys(next).length > 0) return
    const notes = [
      lostForm.lostTime ? `丢失时间：${lostForm.lostTime}` : '',
      lostForm.lostLocation ? `丢失地点：${lostForm.lostLocation}` : '',
      lostForm.contactPhone ? `联系电话：${lostForm.contactPhone}` : '',
      lostForm.description ? `补充说明：${lostForm.description}` : '',
    ].filter(Boolean).join('；')
    try {
      await registerLost(id, { notes })
      toast.success('丢失登记成功')
      setLostOpen(false)
      await loadDetail()
    } catch {
      toast.error('丢失登记失败')
    }
  }

  const openVaccine = () => {
    setVaccineForm({ ...emptyVaccine })
    setVaccineErrors({})
    setVaccineOpen(true)
  }

  const submitVaccine = async () => {
    const next: Record<string, string> = {}
    if (!vaccineForm.vaccineName) next.vaccineName = '请输入疫苗名称'
    if (!vaccineForm.immunityDate) next.immunityDate = '请选择接种日期'
    if (!vaccineForm.veterinaryName) next.veterinaryName = '请输入接种医院/机构'
    setVaccineErrors(next)
    if (Object.keys(next).length > 0) return
    try {
      await addVaccinationRecord(id, vaccineForm)
      toast.success('免疫记录添加成功')
      setVaccineOpen(false)
      await loadRelated()
    } catch {
      toast.error('添加免疫记录失败')
    }
  }

  const removeVaccine = async (row: any) => {
    if (!window.confirm(`确定删除「${row.vaccineName || row.id}」这条免疫记录吗？`)) return
    try {
      await deleteVaccinationRecord(row.id)
      toast.success('删除成功')
      await loadRelated()
    } catch {
      toast.error('删除失败')
    }
  }

  const handleArchive = async () => {
    if (!id) return
    try {
      await generateArchive(id)
      navigate(`/admin/compliance/pet-identity/archive?id=${id}`)
    } catch {
      toast.error('生成电子档案失败')
    }
  }

  if (!id) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mb-4 text-muted-foreground">缺少宠物身份 ID</div>
          <Button variant="outline" onClick={() => navigate('/admin/compliance/pet-identity')}><ArrowLeft className="mr-2 h-4 w-4" /> 返回列表</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" onClick={() => navigate('/admin/compliance/pet-identity')}><ArrowLeft className="mr-2 h-4 w-4" /> 返回列表</Button>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => navigate(`/admin/compliance/pet-identity/create?id=${id}`)}><Edit className="mr-2 h-4 w-4" /> 编辑</Button>
          <Button variant="outline" onClick={handleArchive}><FileText className="mr-2 h-4 w-4" /> 生成电子档案</Button>
          <Button variant="outline" onClick={openLost}><AlertTriangle className="mr-2 h-4 w-4" /> 丢失登记</Button>
        </div>
      </div>

      {loading ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">加载中...</CardContent></Card>
      ) : !detail ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">暂无宠物身份详情</CardContent></Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-center py-4">
                  {detail.avatar ? (
                    <img src={detail.avatar} alt={detail.name || '宠物'} className="h-48 w-48 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-muted text-muted-foreground">暂无头像</div>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <h3 className="text-xl font-semibold">{detail.name || '-'}</h3>
                  <div className="mt-2 flex justify-center gap-2">
                    <Badge variant={detail.gender === 'male' ? 'default' : 'secondary'}>{detail.gender === 'male' ? '公' : '母'}</Badge>
                    <Badge variant="secondary">{detail.type || '-'}</Badge>
                    {detail.isLost && <Badge variant="destructive">已走失</Badge>}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-lg">基本信息</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-3">
                  <div><span className="text-muted-foreground">品种：</span>{detail.breed || '-'}</div>
                  <div><span className="text-muted-foreground">年龄：</span>{Number(detail.age ?? 0)} 月</div>
                  <div><span className="text-muted-foreground">毛色：</span>{detail.color || '-'}</div>
                  <div><span className="text-muted-foreground">体重：</span>{Number(detail.weight ?? 0).toFixed(1)} kg</div>
                  <div><span className="text-muted-foreground">健康状态：</span><Badge variant={healthVariant(detail.healthStatus)}>{healthText[detail.healthStatus] || detail.healthStatus || '-'}</Badge></div>
                  <div><span className="text-muted-foreground">绝育状态：</span><Badge variant={detail.sterilizationStatus ? 'default' : 'secondary'}>{detail.sterilizationStatus ? '已绝育' : '未绝育'}</Badge></div>
                  <div><span className="text-muted-foreground">创建时间：</span>{detail.createdAt || '-'}</div>
                  <div><span className="text-muted-foreground">更新时间：</span>{detail.updatedAt || '-'}</div>
                  <div><span className="text-muted-foreground">档案 ID：</span>{detail.id ?? '-'}</div>
                </div>
                <div className="mt-4 rounded-md bg-muted p-3 text-sm">{detail.description || '暂无描述'}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">芯片信息</CardTitle>
                <Button size="sm" variant="outline" onClick={() => navigate(`/admin/compliance/pet-identity/chip?id=${id}`)}><Cpu className="mr-1 h-4 w-4" /> {chip ? '编辑芯片' : '录入芯片'}</Button>
              </div>
            </CardHeader>
            <CardContent>
              {chip ? (
                <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-3">
                  <div><span className="text-muted-foreground">芯片编码：</span>{chip.chipCode || detail.chipCode || '-'}</div>
                  <div><span className="text-muted-foreground">芯片品牌：</span>{chip.chipBrand || '-'}</div>
                  <div><span className="text-muted-foreground">植入日期：</span>{chip.implantDate || '-'}</div>
                  <div><span className="text-muted-foreground">植入地点：</span>{chip.implantLocation || '-'}</div>
                  <div><span className="text-muted-foreground">激活状态：</span><Badge variant={chip.isActive ? 'default' : 'secondary'}>{chip.isActive ? '已激活' : '未激活'}</Badge></div>
                </div>
              ) : (
                <div className="py-6 text-center text-sm text-muted-foreground">暂未录入芯片信息</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">免疫记录</CardTitle>
                <Button size="sm" onClick={openVaccine}><Plus className="mr-1 h-4 w-4" /> 添加免疫记录</Button>
              </div>
            </CardHeader>
            <CardContent>
              {vaccines.length === 0 ? (
                <div className="py-8 text-center">
                  <QrCode className="mx-auto mb-2 h-10 w-10 opacity-40" />
                  <div className="text-sm text-muted-foreground">暂无免疫记录</div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium">疫苗名称</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">批次</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">接种日期</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">有效期(天)</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">下次接种</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">接种机构</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {vaccines.map((row, idx) => (
                        <tr key={row.id ?? idx} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm">{row.vaccineName || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.vaccineBatch || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.immunityDate || row.vaccinationTime || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.validityPeriod ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.nextImmunityDate || row.nextVaccinationTime || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.veterinaryName || row.hospital || '-'}</td>
                          <td className="px-4 py-3">
                            <Button size="sm" variant="destructive" onClick={() => removeVaccine(row)}><Trash2 className="mr-1 h-4 w-4" /> 删除</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={lostOpen} onOpenChange={setLostOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>宠物丢失登记</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>丢失时间</Label>
              <Input type="datetime-local" value={lostForm.lostTime} onChange={(e) => setLostForm({ ...lostForm, lostTime: e.target.value })} />
              {lostErrors.lostTime && <div className="text-sm text-destructive">{lostErrors.lostTime}</div>}
            </div>
            <div className="space-y-2">
              <Label>丢失地点</Label>
              <Input value={lostForm.lostLocation} onChange={(e) => setLostForm({ ...lostForm, lostLocation: e.target.value })} placeholder="请输入丢失地点" />
              {lostErrors.lostLocation && <div className="text-sm text-destructive">{lostErrors.lostLocation}</div>}
            </div>
            <div className="space-y-2">
              <Label>联系电话</Label>
              <Input value={lostForm.contactPhone} onChange={(e) => setLostForm({ ...lostForm, contactPhone: e.target.value })} placeholder="请输入手机号" />
              {lostErrors.contactPhone && <div className="text-sm text-destructive">{lostErrors.contactPhone}</div>}
            </div>
            <div className="space-y-2">
              <Label>补充说明</Label>
              <textarea value={lostForm.description} onChange={(e) => setLostForm({ ...lostForm, description: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" placeholder="可选" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLostOpen(false)}>取消</Button>
            <Button onClick={submitLost}>确认登记</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={vaccineOpen} onOpenChange={setVaccineOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>添加免疫记录</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>疫苗名称</Label>
              <Input value={vaccineForm.vaccineName} onChange={(e) => setVaccineForm({ ...vaccineForm, vaccineName: e.target.value })} placeholder="如：狂犬疫苗" />
              {vaccineErrors.vaccineName && <div className="text-sm text-destructive">{vaccineErrors.vaccineName}</div>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>疫苗批次</Label>
                <Input value={vaccineForm.vaccineBatch} onChange={(e) => setVaccineForm({ ...vaccineForm, vaccineBatch: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>有效期（天）</Label>
                <Input type="number" min={0} value={vaccineForm.validityPeriod} onChange={(e) => setVaccineForm({ ...vaccineForm, validityPeriod: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>接种日期</Label>
                <Input type="date" value={vaccineForm.immunityDate} onChange={(e) => setVaccineForm({ ...vaccineForm, immunityDate: e.target.value })} />
                {vaccineErrors.immunityDate && <div className="text-sm text-destructive">{vaccineErrors.immunityDate}</div>}
              </div>
              <div className="space-y-2">
                <Label>下次接种日期</Label>
                <Input type="date" value={vaccineForm.nextImmunityDate} onChange={(e) => setVaccineForm({ ...vaccineForm, nextImmunityDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>接种机构/医院</Label>
              <Input value={vaccineForm.veterinaryName} onChange={(e) => setVaccineForm({ ...vaccineForm, veterinaryName: e.target.value })} />
              {vaccineErrors.veterinaryName && <div className="text-sm text-destructive">{vaccineErrors.veterinaryName}</div>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVaccineOpen(false)}>取消</Button>
            <Button onClick={submitVaccine}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
