import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getTradeWarningRecords, handleWarningRecord, getTransactionRiskStatistics } from '@/api/risk/transaction-control'

export default function AbnormalWarningPage() {
  return (
    <RiskListPage
      title="交易异常预警"
      fetcher={getTradeWarningRecords}
      statFetcher={() => getTransactionRiskStatistics()}
      statKeys={[
        { key: 'warningCount', label: '预警总数' },
        { key: 'pendingCount', label: '待处理' },
        { key: 'highRiskCount', label: '高风险' },
        { key: 'handledCount', label: '已处理' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'warningLevel', label: '预警级别', type: 'select', options: [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }] },
        { key: 'warningType', label: '预警类型', type: 'text' },
        { key: 'handleStatus', label: '处理状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已处理', value: 'handled' }] },
      ]}
      columns={[
        { key: 'warningNo', label: '预警编号' },
        { key: 'warningType', label: '预警类型' },
        { key: 'warningLevel', label: '级别', render: (r) => <StatusBadge value={r.warningLevel} /> },
        { key: 'orderNo', label: '关联订单' },
        { key: 'merchantName', label: '商家' },
        { key: 'handleStatus', label: '状态', render: (r) => <StatusBadge value={r.handleStatus} /> },
        { key: 'createTime', label: '预警时间' },
      ]}
      detailFields={[
        { key: 'warningNo', label: '预警编号' }, { key: 'warningType', label: '预警类型' }, { key: 'warningLevel', label: '级别' },
        { key: 'orderNo', label: '关联订单' }, { key: 'merchantName', label: '商家' }, { key: 'warningContent', label: '预警内容' },
        { key: 'handleStatus', label: '状态' }, { key: 'handleResult', label: '处理结果' }, { key: 'createTime', label: '预警时间' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理交易异常预警',
        fields: [
          { key: 'handleType', label: '处理方式', type: 'select', options: [{ label: '标记处理', value: 'handle' }, { label: '忽略', value: 'ignore' }] },
          { key: 'remark', label: '处理说明', type: 'textarea' },
        ],
        submit: (row, v) => handleWarningRecord(row.id, { handleType: v.handleType, result: v.remark, remark: v.remark }),
      }}
      exportName="交易异常预警"
    />
  )
}
