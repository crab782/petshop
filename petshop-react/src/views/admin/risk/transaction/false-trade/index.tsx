import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { getTransactionRiskList, handleTransactionRisk, getTransactionRiskStatistics } from '@/api/risk/transaction-control'

export default function FalseTradePage() {
  return (
    <RiskListPage
      title="虚假交易检测"
      fetcher={(params) => getTransactionRiskList({ ...params, riskType: params.riskType || 'false_trade' })}
      statFetcher={() => getTransactionRiskStatistics()}
      statKeys={[
        { key: 'totalCount', label: '风险总数' },
        { key: 'pendingCount', label: '待处理' },
        { key: 'handledCount', label: '已处理' },
        { key: 'highRiskCount', label: '高风险' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'riskLevel', label: '风险等级', type: 'select', options: [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }] },
        { key: 'handleStatus', label: '处理状态', type: 'select', options: [{ label: '待处理', value: 'pending' }, { label: '已处理', value: 'handled' }] },
        { key: 'startTime', label: '开始日期', type: 'date' },
        { key: 'endTime', label: '结束日期', type: 'date' },
      ]}
      columns={[
        { key: 'orderNo', label: '订单号' },
        { key: 'merchantName', label: '商家' },
        { key: 'riskType', label: '风险类型' },
        { key: 'riskLevel', label: '风险等级', render: (r) => <StatusBadge value={r.riskLevel} /> },
        { key: 'handleStatus', label: '处理状态', render: (r) => <StatusBadge value={r.handleStatus} /> },
        { key: 'amount', label: '金额', render: (r) => `¥${Number(r.amount ?? 0).toFixed(2)}` },
        { key: 'createTime', label: '发现时间' },
      ]}
      detailFields={[
        { key: 'orderNo', label: '订单号' }, { key: 'merchantName', label: '商家' }, { key: 'userId', label: '用户 ID' },
        { key: 'riskType', label: '风险类型' }, { key: 'riskLevel', label: '风险等级' }, { key: 'riskReason', label: '风险原因' },
        { key: 'handleStatus', label: '处理状态' }, { key: 'handleResult', label: '处理结果' }, { key: 'createTime', label: '发现时间' },
      ]}
      handleConfig={{
        label: '处理',
        title: '处理虚假交易风险',
        fields: [
          { key: 'handleType', label: '处理方式', type: 'select', options: [{ label: '标记正常', value: 'mark_normal' }, { label: '冻结账户', value: 'freeze' }, { label: '取消订单', value: 'cancel_order' }] },
          { key: 'handleResult', label: '处理结果', type: 'textarea' },
        ],
        submit: (row, v) => handleTransactionRisk(row.id, { handleType: v.handleType, handleResult: v.handleResult, handleRemark: v.handleResult }),
      }}
      exportName="虚假交易检测"
    />
  )
}
