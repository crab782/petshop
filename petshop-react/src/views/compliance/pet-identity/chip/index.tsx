import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search } from 'lucide-react'
import {
  getPetIdentityDetail,
  getChipInfo,
  getChipByCode,
  saveChipInfo,
} from '@/api/compliance/pet-identity'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const defaultForm = { id: null as number | null, chipCode: '', implantDate: '', implantLocation: '', chipBrand: '', isActive: true }

export default function PetIdentityChipPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const petId = searchParams.get('id') || ''

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pet, setPet] = useState<any>(null)
  const [form, setForm] = useState<any>({ ...defaultForm })
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!petId) return
    setLoading(true)
    try {
      const [petRes, chipRes] = await Promise.all([
        getPetIdentityDetail(petId).catch(() => null),
        getChipInfo(petId).catch(() => null),
      ])
      setPet(petRes || null)
      if (chipRes) {
        setForm({
          id: chipRes.id ?? null,
          chipCode: chipRes.chipCode || '',
          implantDate: chipRes.implantDate ? String(chipRes.implantDate).slice(0, 16) : '',
          implantLocation: chipRes.implantLocation || '',
          chipBrand: chipRes.chipBrand || '',
          isActive: chipRes.isActive ?? true,
        })
      } else {
        setForm({ ...defaultForm })
      }
    } catch {
      toast.error('加载芯片信息失败')
    } finally {
      setLoading(false)
    }
  }, [petId])

  useEffect(() => { load() }, [load])

  const handleQueryByCode = async () => {
    if (!/^\d{15}$/.test(form.chipCode)) {
      setError('芯片编码必须为15位数字')
      return
    }
    setError('')
    try {
      const res: any = await getChipByCode(form.chipCode)
      if (res) {
        setForm({
          id: res.id ?? null,
          chipCode: res.chipCode || form.chipCode,
          implantDate: res.implantDate ? String(res.implantDate).slice(0, 16) : '',
          implantLocation: res.implantLocation || '',
          chipBrand: res.chipBrand || '',
          isActive: res.isActive ?? true,
        })
        toast.success('已查询到芯片信息')
      } else {
        toast.warning('未找到该芯片编码对应的芯片')
      }
    } catch {
      toast.warning('未找到该芯片编码对应的芯片')
    }
  }

  const handleSubmit = async () => {
    if (!/^\d{15}$/.test(form.chipCode)) {
      setError('芯片编码必须为15位数字')
      return
    }
    setError('')
    setSaving(true)
    try {
      await saveChipInfo(petId, {
        id: form.id,
        chipCode: form.chipCode,
        implantDate: form.implantDate || undefined,
        implantLocation: form.implantLocation,
        chipBrand: form.chipBrand,
        isActive: form.isActive,
      })
      toast.success('芯片信息保存成功')
      navigate(`/admin/compliance/pet-identity/detail?id=${petId}`)
    } catch {
      toast.error('芯片信息保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (!petId) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mb-4 text-muted-foreground">缺少宠物身份 ID，无法录入芯片信息</div>
          <Button variant="outline" onClick={() => navigate('/admin/compliance/pet-identity')}><ArrowLeft className="mr-2 h-4 w-4" /> 返回列表</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => navigate(`/admin/compliance/pet-identity/detail?id=${petId}`)}><ArrowLeft className="mr-2 h-4 w-4" /> 返回详情</Button>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">宠物信息</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-4 text-center text-muted-foreground">加载中...</div>
          ) : pet ? (
            <div className="flex items-center gap-4">
              {pet.avatar ? (
                <img src={pet.avatar} alt={pet.name || '宠物'} className="h-16 w-16 rounded-lg object-cover" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">无头像</div>
              )}
              <div className="text-sm">
                <div className="text-base font-medium">{pet.name || '-'}</div>
                <div className="text-muted-foreground">类型：{pet.type || '-'} · 品种：{pet.breed || '-'}</div>
                <div className="text-muted-foreground">当前芯片编码：{pet.chipCode || '未录入'}</div>
              </div>
            </div>
          ) : (
            <div className="py-4 text-center text-sm text-muted-foreground">未获取到宠物档案信息</div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">{form.id ? '编辑芯片信息' : '录入芯片信息'}</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>芯片编码（15 位数字）</Label>
              <div className="flex gap-2">
                <Input
                  value={form.chipCode}
                  maxLength={15}
                  inputMode="numeric"
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 15)
                    setForm({ ...form, chipCode: val })
                    if (error) setError('')
                  }}
                  placeholder="请输入 15 位芯片编码"
                />
                <Button variant="outline" onClick={handleQueryByCode}><Search className="mr-2 h-4 w-4" /> 按编码查询</Button>
              </div>
              {error && <div className="text-sm text-destructive">{error}</div>}
            </div>
            <div className="space-y-2">
              <Label>植入日期</Label>
              <Input type="datetime-local" value={form.implantDate} onChange={(e) => setForm({ ...form, implantDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>芯片品牌</Label>
              <Input value={form.chipBrand} onChange={(e) => setForm({ ...form, chipBrand: e.target.value })} placeholder="如：ISO11784" />
            </div>
            <div className="space-y-2">
              <Label>植入地点/机构</Label>
              <Input value={form.implantLocation} onChange={(e) => setForm({ ...form, implantLocation: e.target.value })} placeholder="请输入植入地点或机构" />
            </div>
            <div className="space-y-2">
              <Label>激活状态</Label>
              <Select value={form.isActive ? 'true' : 'false'} onValueChange={(v) => setForm({ ...form, isActive: v === 'true' })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">已激活</SelectItem>
                  <SelectItem value="false">未激活</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 flex gap-4 border-t pt-6">
            <Button onClick={handleSubmit} disabled={saving}><Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : '保存芯片信息'}</Button>
            <Button variant="outline" onClick={() => navigate(`/admin/compliance/pet-identity/detail?id=${petId}`)}>取消</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
