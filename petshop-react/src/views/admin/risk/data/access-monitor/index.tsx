import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getDataAccessRecords, getDataAccessStatistics } from '@/api/risk/data-control'

export default function AccessMonitorPage() {
  return (
    <RiskListPage
      title="数据访问监控"
      fetcher={getDataAccessRecords}
      statFetcher={() => getDataAccessStatistics()}
      statKeys={[
        { key: 'totalCount', label: '访问总数' },
        { key: 'todayCount', label: '今日访问' },
        { key: 'abnormalCount', label: '异常访问' },
        { key: 'sensitiveCount', label: '敏感数据访问' },
      ]}
      filters={[
        { key: 'keyword', label: '操作人/IP', type: 'text' },
        { key: 'accessType', label: '访问类型', type: 'select', options: [{ label: '查询', value: 'query' }, { label: '导出', value: 'export' }, { label: '修改', value: 'update' }, { label: '删除', value: 'delete' }] },
        { key: 'startTime', label: '开始日期', type: 'date' },
        { key: 'endTime', label: '结束日期', type: 'date' },
      ]}
      columns={[
        { key: 'recordNo', label: '记录编号' },
        { key: 'operator', label: '操作人' },
        { key: 'accessType', label: '访问类型' },
        { key: 'dataSource', label: '数据源' },
        { key: 'ipAddress', label: 'IP 地址' },
        { key: 'riskLevel', label: '风险等级', render: (r) => <StatusBadge value={r.riskLevel} /> },
        { key: 'createTime', label: '访问时间' },
      ]}
      detailFields={[
        { key: 'recordNo', label: '记录编号' }, { key: 'operator', label: '操作人' }, { key: 'accessType', label: '访问类型' },
        { key: 'dataSource', label: '数据源' }, { key: 'ipAddress', label: 'IP 地址' }, { key: 'riskLevel', label: '风险等级' },
        { key: 'accessContent', label: '访问内容' }, { key: 'createTime', label: '访问时间' },
      ]}
      exportName="数据访问监控"
      emptyHint="数据访问监控后端接口暂未实现，当前仅展示空数据"
    />
  )
}
