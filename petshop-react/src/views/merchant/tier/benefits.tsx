import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Inbox } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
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
import { Badge } from '@/components/ui/Badge'
import { getTierBenefits, TIER_LEVELS, type TierBenefit } from '@/api/merchant-tier'
import styles from './benefits.module.css'

/** 对应 Vue views/merchant/tier/benefits.vue：分层权益管理 */
const TierBenefits = () => {
  const [selectedTier, setSelectedTier] = useState('GOLD')
  const [benefits, setBenefits] = useState<TierBenefit[]>([])

  useEffect(() => {
    let cancelled = false
    getTierBenefits(selectedTier)
      .then((response) => {
        if (cancelled) return
        // 与 Vue 原页一致读取 response.data，同时兼容拦截器直接解包为数组的响应
        const list = (response as { data?: TierBenefit[] })?.data
        setBenefits(list ?? (Array.isArray(response) ? response : []))
      })
      .catch(() => {
        if (!cancelled) toast.error('获取权益列表失败')
      })
    return () => {
      cancelled = true
    }
  }, [selectedTier])

  const handleTierChange = (value: string) => {
    setSelectedTier(value)
  }

  return (
    <div className={styles.tierBenefitsContainer}>
      <Card>
        <CardHeader className="border-b px-5 py-4">
          <div className={styles.cardHeader}>
            <span>分层权益管理</span>
            <Select value={selectedTier} onValueChange={handleTierChange}>
              <SelectTrigger className="w-[180px]" aria-label="选择分层等级">
                <SelectValue placeholder="选择分层等级" />
              </SelectTrigger>
              <SelectContent>
                {TIER_LEVELS.map((tier) => (
                  <SelectItem key={tier.level} value={tier.level}>
                    {tier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          {benefits.length > 0 ? (
            <Table className="border">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[180px]">权益名称</TableHead>
                  <TableHead className="w-[150px]">权益类型</TableHead>
                  <TableHead>权益描述</TableHead>
                  <TableHead className="w-[120px]">权益值</TableHead>
                  <TableHead className="w-[80px]">排序</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {benefits.map((row) => (
                  <TableRow key={row.id} className="even:bg-muted/30">
                    <TableCell>{row.benefitName}</TableCell>
                    <TableCell>{row.benefitTypeName || row.benefitType}</TableCell>
                    <TableCell>{row.benefitDescription}</TableCell>
                    <TableCell>{row.benefitValue}</TableCell>
                    <TableCell>{row.sortOrder}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.isActive
                            ? 'bg-green-100 text-green-700 hover:bg-green-100'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-100'
                        }
                      >
                        {row.isActive ? '启用' : '禁用'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Inbox className="h-12 w-12 mb-3 opacity-40" />
              <p>暂无权益数据</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default TierBenefits
