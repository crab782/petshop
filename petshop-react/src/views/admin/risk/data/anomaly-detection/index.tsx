import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getDataAnomalyList, handleDataAnomaly, getDataAnomalyStatistics } from '@/api/risk/data-control'

export default function AnomalyDetectionPage() {
  return (
    <RiskListPage
      title="数据异常检测"
      fetcher={getDataAnomalyList}
      statFetcher={() => getDataAnomalyStatistics()}
      statKeys={[
        { key: 'totalCount', label: '异常总数' },
        { key: 'pendingCount', label: '待处理' },
        { key: 'handledCount', label: '已处理' },
        { key: 'highRiskCount', label: '高风险' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'anomalyType', label: '异常类型', type: 'select', options: [{ label: '数据量异常', value: 'volume' }, { label: '频率异常', value: 'frequency' }, { label: '内容异常', value: 'content' }] },
        { key: 'handleStatus', label: '处理状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已处理', value: 'handled' }] },
      ]}
      columns={[
        { key: 'recordNo', label: '记录编号' },
        { key: 'anomalyType', label: '异常类型' },
        { key: 'dataSource', label: '数据源' },
        { key: 'description', label: '异常描述' },
        { key: 'riskLevel', label: '风险等级', render: (r) => <StatusBadge value={r.riskLevel} /> },
        { key: 'handleStatus', label: '状态', render: (r) => <StatusBadge value={r.handleStatus} /> },
        { key: 'createTime', label: '发现时间' },
      ]}
      detailFields={[
        { key: 'recordNo', label: '记录编号' }, { key: 'anomalyType', label: '异常类型' }, { key: 'dataSource', label: '数据源' },
        { key: 'description', label: '异常描述' }, { key: 'riskLevel', label: '风险等级' }, { key: 'handleStatus', label: '状态' },
        { key: 'handleResult', label: '处理结果' }, { key: 'createTime', label: '发现时间' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理数据异常',
        fields: [
          { key: 'handleResult', label: '处理结果', type: 'select', options: [{ label: '确认异常', value: 'confirmed' }, { label: '误报', value: 'false_positive' }, { label: '已修复', value: 'fixed' }] },
          { key: 'remark', label: '处理说明', type: 'textarea', required: false },
        ],
        submit: (row, v) => handleDataAnomaly(row.id, { handleResult: v.handleResult, remark: v.remark }),
      }}
      exportName="数据异常检测"
      emptyHint="数据异常检测后端接口暂未实现，当前仅展示空数据"
    />
  )
}
