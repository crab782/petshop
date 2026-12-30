import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import {
  getVulnerabilityList,
  updateVulnerabilityStatus,
  executeVulnerabilityScan,
  getSecurityStatistics,
} from '@/api/risk/security-control'
import { Button } from '@/components/ui/Button'

export default function SystemSecurityPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => executeVulnerabilityScan('full', 'all')}>执行漏洞扫描</Button>
      </div>
      <RiskListPage
        title="系统安全与漏洞记录"
        fetcher={getVulnerabilityList}
        statFetcher={() => getSecurityStatistics()}
        statKeys={[
          { key: 'totalVulnerabilities', label: '漏洞总数' },
          { key: 'pendingFixCount', label: '待修复' },
          { key: 'fixedCount', label: '已修复' },
          { key: 'highRiskCount', label: '高危漏洞' },
        ]}
        filters={[
          { key: 'keyword', label: '漏洞名称', type: 'text' },
          { key: 'severityLevel', label: '漏洞等级', type: 'select', options: [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }, { label: '严重', value: 'critical' }] },
          { key: 'fixStatus', label: '修复状态', type: 'select', options: [{ label: '待修复', value: 'pending' }, { label: '修复中', value: 'fixing' }, { label: '已修复', value: 'fixed' }] },
          { key: 'vulnerabilityType', label: '漏洞类型', type: 'text' },
        ]}
        columns={[
          { key: 'vulnerabilityNo', label: '漏洞编号' },
          { key: 'name', label: '漏洞名称' },
          { key: 'vulnerabilityType', label: '漏洞类型' },
          { key: 'severityLevel', label: '等级', render: (r) => <StatusBadge value={r.severityLevel} /> },
          { key: 'fixStatus', label: '修复状态', render: (r) => <StatusBadge value={r.fixStatus} /> },
          { key: 'createTime', label: '发现时间' },
        ]}
        detailFields={[
          { key: 'vulnerabilityNo', label: '漏洞编号' }, { key: 'name', label: '漏洞名称' }, { key: 'vulnerabilityType', label: '漏洞类型' },
          { key: 'severityLevel', label: '等级' }, { key: 'fixStatus', label: '修复状态' }, { key: 'description', label: '漏洞描述' },
          { key: 'fixRemark', label: '修复说明' }, { key: 'createTime', label: '发现时间' },
        ]}
        handleConfig={{
          label: '更新状态',
          title: '更新漏洞修复状态',
          fields: [
            { key: 'fixStatus', label: '修复状态', type: 'select', options: [{ label: '待修复', value: 'pending' }, { label: '修复中', value: 'fixing' }, { label: '已修复', value: 'fixed' }] },
            { key: 'fixRemark', label: '修复说明', type: 'textarea', required: false },
          ],
          submit: (row, v) => updateVulnerabilityStatus(row.id, v.fixStatus, v.fixRemark),
        }}
        exportName="系统安全漏洞"
      />
    </div>
  )
}
