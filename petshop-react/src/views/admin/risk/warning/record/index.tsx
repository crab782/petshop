import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import {
  getWarningRecordList,
  handleWarningRecord,
  batchHandleWarningRecords,
  getWarningRecordStatistics,
} from '@/api/risk/warning-management'

export default function WarningRecordPage() {
  return (
    <RiskListPage
      title="预警记录"
      fetcher={getWarningRecordList}
      statFetcher={() => getWarningRecordStatistics()}
      statKeys={[
        { key: 'totalCount', label: '预警总数' },
        { key: 'pendingCount', label: '待处理' },
        { key: 'handledCount', label: '已处理' },
        { key: 'highRiskCount', label: '高风险' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'warningType', label: '预警类型', type: 'select', options: [{ label: '交易预警', value: 'transaction' }, { label: '内容预警', value: 'content' }, { label: '资质预警', value: 'qualification' }, { label: '数据预警', value: 'data' }, { label: '安全预警', value: 'security' }] },
        { key: 'warningLevel', label: '预警级别', type: 'select', options: [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }, { label: '严重', value: 'critical' }] },
        { key: 'handleStatus', label: '处理状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已处理', value: 'handled' }] },
        { key: 'startTime', label: '开始日期', type: 'date' },
        { key: 'endTime', label: '结束日期', type: 'date' },
      ]}
      columns={[
        { key: 'warningNo', label: '预警编号' },
        { key: 'warningTitle', label: '预警标题' },
        { key: 'warningType', label: '预警类型' },
        { key: 'warningLevel', label: '级别', render: (r) => <StatusBadge value={r.warningLevel} /> },
        { key: 'warningContent', label: '预警内容' },
        { key: 'handleStatus', label: '状态', render: (r) => <StatusBadge value={r.handleStatus} /> },
        { key: 'createTime', label: '触发时间' },
      ]}
      detailFields={[
        { key: 'warningNo', label: '预警编号' }, { key: 'warningTitle', label: '预警标题' }, { key: 'warningType', label: '预警类型' },
        { key: 'warningLevel', label: '级别' }, { key: 'warningContent', label: '预警内容' }, { key: 'handleStatus', label: '状态' },
        { key: 'handleResult', label: '处理结果' }, { key: 'notifyStatus', label: '通知状态' }, { key: 'createTime', label: '触发时间' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理预警记录',
        fields: [
          { key: 'handleType', label: '处理方式', type: 'select', options: [{ label: '标记处理', value: 'handle' }, { label: '通知', value: 'notify' }, { label: '忽略', value: 'ignore' }] },
          { key: 'handleRemark', label: '处理说明', type: 'textarea', required: false },
        ],
        submit: (row, v) => handleWarningRecord(row.id, v),
      }}
      batchHandle={{
        label: '处理',
        fields: [
          { key: 'handleType', label: '处理方式', type: 'select', options: [{ label: '标记处理', value: 'handle' }, { label: '通知', value: 'notify' }] },
          { key: 'handleRemark', label: '处理说明', type: 'textarea', required: false },
        ],
        submit: (ids, v) => batchHandleWarningRecords(ids, v),
      }}
      exportName="预警记录"
    />
  )
}
