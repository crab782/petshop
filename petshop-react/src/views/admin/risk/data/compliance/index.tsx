import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import {
  getDataComplianceCheckList,
  executeDataComplianceCheck,
  updateDataComplianceCheckStatus,
  getDataComplianceStatistics,
} from '@/api/risk/data-control'

export default function CompliancePage() {
  return (
    <RiskListPage
      title="数据合规管控"
      fetcher={getDataComplianceCheckList}
      statFetcher={() => getDataComplianceStatistics()}
      statKeys={[
        { key: 'totalCount', label: '检查总数' },
        { key: 'pendingCount', label: '待处理' },
        { key: 'completedCount', label: '已完成' },
        { key: 'passRate', label: '合规通过率' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'complianceType', label: '合规类型', type: 'select', options: [{ label: '隐私保护', value: 'privacy' }, { label: '数据安全', value: 'security' }, { label: '权限合规', value: 'permission' }] },
        { key: 'status', label: '检查状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已完成', value: 'completed' }] },
      ]}
      columns={[
        { key: 'recordNo', label: '检查编号' },
        { key: 'complianceType', label: '合规类型' },
        { key: 'target', label: '检查对象' },
        { key: 'score', label: '合规评分', render: (r) => `${Number(r.score ?? r.complianceScore ?? 0).toFixed(1)}` },
        { key: 'status', label: '状态', render: (r) => <StatusBadge value={r.status} /> },
        { key: 'createTime', label: '检查时间' },
      ]}
      detailFields={[
        { key: 'recordNo', label: '检查编号' }, { key: 'complianceType', label: '合规类型' }, { key: 'target', label: '检查对象' },
        { key: 'score', label: '合规评分' }, { key: 'status', label: '状态' }, { key: 'result', label: '检查结果' }, { key: 'createTime', label: '检查时间' },
      ]}
      rowActions={[
        { label: '执行检查', onClick: (row) => executeDataComplianceCheck(row.complianceType || 'privacy', row.target || String(row.id)) },
        { label: '标记完成', onClick: (row) => updateDataComplianceCheckStatus(row.id, 'completed') },
      ]}
      exportName="数据合规管控"
      emptyHint="数据合规管控后端接口暂未实现，当前仅展示空数据"
    />
  )
}
