import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getAttackDetectionList, addIpBlacklist, getSecurityStatistics } from '@/api/risk/security-control'

export default function AttackDetectionPage() {
  return (
    <RiskListPage
      title="攻击检测拦截"
      fetcher={getAttackDetectionList}
      statFetcher={() => getSecurityStatistics()}
      statKeys={[
        { key: 'totalAttacks', label: '攻击总数' },
        { key: 'blockedCount', label: '已拦截' },
        { key: 'todayAttacks', label: '今日攻击' },
        { key: 'highRiskCount', label: '高危攻击' },
      ]}
      filters={[
        { key: 'keyword', label: 'IP/来源', type: 'text' },
        { key: 'attackType', label: '攻击类型', type: 'select', options: [{ label: 'SQL 注入', value: 'sql_injection' }, { label: 'XSS', value: 'xss' }, { label: 'CSRF', value: 'csrf' }, { label: '暴力破解', value: 'brute_force' }] },
        { key: 'interceptStatus', label: '拦截状态', type: 'select', options: [{ label: '已拦截', value: 'blocked' }, { label: '未拦截', value: 'passed' }] },
        { key: 'riskLevel', label: '风险等级', type: 'select', options: [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }] },
        { key: 'startTime', label: '开始日期', type: 'date' },
        { key: 'endTime', label: '结束日期', type: 'date' },
      ]}
      columns={[
        { key: 'attackNo', label: '攻击编号' },
        { key: 'attackType', label: '攻击类型' },
        { key: 'sourceIp', label: '来源 IP' },
        { key: 'targetUrl', label: '目标地址' },
        { key: 'riskLevel', label: '风险等级', render: (r) => <StatusBadge value={r.riskLevel} /> },
        { key: 'interceptStatus', label: '拦截状态', render: (r) => <StatusBadge value={r.interceptStatus} /> },
        { key: 'createTime', label: '攻击时间' },
      ]}
      detailFields={[
        { key: 'attackNo', label: '攻击编号' }, { key: 'attackType', label: '攻击类型' }, { key: 'sourceIp', label: '来源 IP' },
        { key: 'targetUrl', label: '目标地址' }, { key: 'riskLevel', label: '风险等级' }, { key: 'interceptStatus', label: '拦截状态' },
        { key: 'description', label: '攻击详情' }, { key: 'createTime', label: '攻击时间' },
      ]}
      handleConfig={{
        label: '封禁 IP',
        title: '封禁来源 IP',
        fields: [
          { key: 'duration', label: '封禁时长（分钟）', type: 'select', options: [{ label: '60 分钟', value: '60' }, { label: '24 小时', value: '1440' }, { label: '7 天', value: '10080' }] },
          { key: 'reason', label: '封禁原因', type: 'textarea' },
        ],
        submit: (row, v) => addIpBlacklist(row.sourceIp || row.ipAddress || '', v.reason, Number(v.duration)),
      }}
      exportName="攻击检测拦截"
    />
  )
}
