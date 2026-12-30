import RiskListPage, { StatusBadge } from '../../components/RiskListPage'
import { contentControlApi } from '@/api/risk/content-control'

const auditFields = [
  { key: 'auditStatus', label: '审核结果', type: 'select' as const, options: [{ label: '通过', value: 'approved' }, { label: '驳回', value: 'rejected' }] },
  { key: 'auditRemark', label: '审核说明', type: 'textarea' as const, required: false },
]

export default function UserContentPage() {
  return (
    <RiskListPage
      title="用户内容审核"
      fetcher={contentControlApi.getUserContentList}
      statFetcher={contentControlApi.getUserContentStatistics}
      statKeys={[
        { key: 'totalCount', label: '内容总数' },
        { key: 'pendingCount', label: '待审核' },
        { key: 'approvedCount', label: '已通过' },
        { key: 'rejectedCount', label: '已驳回' },
      ]}
      filters={[
        { key: 'keyword', label: '关键词', type: 'text' },
        { key: 'auditStatus', label: '审核状态', type: 'select', options: [{ label: '待审核', value: 'pending' }, { label: '已通过', value: 'approved' }, { label: '已驳回', value: 'rejected' }] },
        { key: 'contentType', label: '内容类型', type: 'select', options: [{ label: '动态', value: 'post' }, { label: '评论', value: 'comment' }] },
      ]}
      columns={[
        { key: 'contentId', label: '内容 ID' },
        { key: 'userName', label: '用户' },
        { key: 'contentType', label: '类型' },
        { key: 'content', label: '内容' },
        { key: 'riskLevel', label: '风险等级', render: (r) => <StatusBadge value={r.riskLevel} /> },
        { key: 'auditStatus', label: '审核状态', render: (r) => <StatusBadge value={r.auditStatus} /> },
        { key: 'createTime', label: '发布时间' },
      ]}
      detailFields={[
        { key: 'contentId', label: '内容 ID' }, { key: 'userName', label: '用户' }, { key: 'contentType', label: '类型' },
        { key: 'content', label: '内容' }, { key: 'riskLevel', label: '风险等级' }, { key: 'auditStatus', label: '审核状态' },
        { key: 'auditRemark', label: '审核说明' }, { key: 'createTime', label: '发布时间' },
      ]}
      handleConfig={{
        label: '审核',
        title: '审核用户内容',
        fields: auditFields,
        submit: (row, v) => contentControlApi.auditUserContent(row.id, v),
      }}
      exportName="用户内容审核"
      emptyHint="内容审核后端接口暂未实现，当前仅展示空数据"
    />
  )
}
