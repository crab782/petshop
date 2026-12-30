import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import {
  getPetIdentityDetail,
  getChipInfo,
  getVaccinationRecords,
  generateArchive,
  downloadArchive,
} from '@/api/compliance/pet-identity'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

const healthText: Record<string, string> = { healthy: '健康', sick: '患病', recovering: '康复中' }

export default function PetIdentityArchivePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id') || ''

  const [loading, setLoading] = useState(false)
  const [pet, setPet] = useState<any>(null)
  const [chip, setChip] = useState<any>(null)
  const [vaccines, setVaccines] = useState<any[]>([])
  const [archive, setArchive] = useState<any>(null)
  const [archiveHint, setArchiveHint] = useState('')

  const load = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const [petRes, chipRes, vaccineRes, archiveRes] = await Promise.all([
        getPetIdentityDetail(id).catch(() => null),
        getChipInfo(id).catch(() => null),
        getVaccinationRecords(id).catch(() => []),
        generateArchive(id).catch(() => null),
      ])
      setPet(petRes || null)
      setChip(chipRes || null)
      const vaccineList = Array.isArray(vaccineRes) ? vaccineRes : vaccineRes?.list ?? vaccineRes?.data ?? []
      setVaccines(vaccineList)
      if (archiveRes && typeof archiveRes === 'object' && Object.keys(archiveRes).length > 0) {
        setArchive(archiveRes)
        setArchiveHint('')
      } else {
        setArchive({
          archiveNo: petRes?.id ? `PET-${petRes.id}` : '',
          generatedAt: new Date().toISOString(),
          pet: petRes,
          chip: chipRes,
          vaccinations: vaccineList,
        })
        setArchiveHint('后端电子档案接口暂无数据，当前展示由宠物档案信息本地组装的档案内容')
      }
    } catch {
      toast.error('加载电子档案失败')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  const handleDownload = async () => {
    try {
      const data: any = await downloadArchive(id).catch(() => null)
      const content = data && typeof data === 'object' && Object.keys(data).length > 0 ? data : archive
      const blob = new Blob([`\uFEFF${JSON.stringify(content ?? {}, null, 2)}`], { type: 'application/json;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `宠物电子档案_${pet?.name || id}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('档案已下载')
    } catch {
      toast.error('档案下载失败')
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
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Button variant="outline" onClick={() => navigate(`/admin/compliance/pet-identity/detail?id=${id}`)}><ArrowLeft className="mr-2 h-4 w-4" /> 返回详情</Button>
        <div className="flex gap-2">
          <Button onClick={handleDownload}><Download className="mr-2 h-4 w-4" /> 下载档案</Button>
          <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> 打印档案</Button>
        </div>
      </div>

      {archiveHint && (
        <div className="rounded-md border border-yellow-300 bg-yellow-50 px-4 py-2 text-sm text-yellow-800 print:hidden">{archiveHint}</div>
      )}

      {loading ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">加载中...</CardContent></Card>
      ) : (
        <Card className="print:border-0 print:shadow-none">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">宠物电子档案</CardTitle>
              <div className="text-sm text-muted-foreground">档案编号：{archive?.archiveNo || archive?.id || '-'}</div>
            </div>
            <div className="text-sm text-muted-foreground">生成时间：{archive?.generatedAt || archive?.createTime || '-'}</div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="flex flex-col items-center">
                {pet?.avatar ? (
                  <img src={pet.avatar} alt={pet.name || '宠物'} className="h-40 w-40 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-36 w-36 items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">暂无头像</div>
                )}
                <div className="mt-3 text-lg font-semibold">{pet?.name || '-'}</div>
                <div className="mt-1 flex gap-2">
                  <Badge variant="secondary">{pet?.type || '-'}</Badge>
                  <Badge variant={pet?.gender === 'male' ? 'default' : 'secondary'}>{pet?.gender === 'male' ? '公' : '母'}</Badge>
                </div>
              </div>

              <div className="space-y-2 text-sm md:col-span-2">
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-muted-foreground">品种：</span>{pet?.breed || '-'}</div>
                  <div><span className="text-muted-foreground">年龄：</span>{Number(pet?.age ?? 0)} 月</div>
                  <div><span className="text-muted-foreground">毛色：</span>{pet?.color || '-'}</div>
                  <div><span className="text-muted-foreground">体重：</span>{Number(pet?.weight ?? 0).toFixed(1)} kg</div>
                  <div><span className="text-muted-foreground">健康状态：</span>{healthText[pet?.healthStatus] || pet?.healthStatus || '-'}</div>
                  <div><span className="text-muted-foreground">绝育状态：</span>{pet?.sterilizationStatus ? '已绝育' : '未绝育'}</div>
                  <div><span className="text-muted-foreground">是否走失：</span>{pet?.isLost ? '已走失' : '未走失'}</div>
                  <div><span className="text-muted-foreground">主人：</span>{pet?.userName || pet?.userId || '-'}</div>
                </div>
                <div className="rounded-md bg-muted p-3">{pet?.description || '暂无描述'}</div>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-base font-medium">芯片信息</h4>
              {chip ? (
                <div className="grid grid-cols-2 gap-3 rounded-lg border p-4 text-sm md:grid-cols-3">
                  <div><span className="text-muted-foreground">芯片编码：</span>{chip.chipCode || pet?.chipCode || '-'}</div>
                  <div><span className="text-muted-foreground">芯片品牌：</span>{chip.chipBrand || '-'}</div>
                  <div><span className="text-muted-foreground">植入日期：</span>{chip.implantDate || '-'}</div>
                  <div><span className="text-muted-foreground">植入地点：</span>{chip.implantLocation || '-'}</div>
                  <div><span className="text-muted-foreground">激活状态：</span>{chip.isActive ? '已激活' : '未激活'}</div>
                </div>
              ) : (
                <div className="rounded-lg border p-4 text-center text-sm text-muted-foreground">暂未录入芯片信息</div>
              )}
            </div>

            <div>
              <h4 className="mb-3 text-base font-medium">免疫记录</h4>
              {vaccines.length === 0 ? (
                <div className="rounded-lg border p-4 text-center text-sm text-muted-foreground">暂无免疫记录</div>
              ) : (
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium">疫苗名称</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">批次</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">接种日期</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">下次接种</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">接种机构</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {vaccines.map((row, idx) => (
                        <tr key={row.id ?? idx}>
                          <td className="px-4 py-3 text-sm">{row.vaccineName || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.vaccineBatch || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.immunityDate || row.vaccinationTime || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.nextImmunityDate || row.nextVaccinationTime || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.veterinaryName || row.hospital || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center justify-center rounded-lg border p-6">
              {archive?.qrCode || archive?.qrCodeUrl ? (
                <img src={archive.qrCodeUrl || archive.qrCode} alt="档案二维码" className="h-40 w-40 object-contain" />
              ) : (
                <div className="text-center text-sm text-muted-foreground">
                  暂无二维码数据
                  <div className="mt-1 text-xs">档案链接：{archive?.archiveUrl || '-'}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
