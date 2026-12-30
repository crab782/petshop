// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/shop-audit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElDescriptions, ElDescriptionsItem, ElDialog, ElEmpty, ElForm, ElFormItem, ElImage, ElInput, ElPagination, ElTable, ElTableColumn } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getPendingShops, auditShop, type Shop } from '@/api/admin'
import { Check, X, Eye, Search } from '@/migration/compat/icons'
import './index.migrated.css'
import { defineOptions } from '@/migration/compat'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Close, View } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopAudit'
})





const loading = ref(false)
const shops = ref<Shop[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedShop = ref<Shop | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<Shop[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const fetchPendingShops = async () => {
  loading.value = true
  try {
    const res = await getPendingShops({
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    })
    // request.ts拦截器已解包，res直接是Shop[]数组
    shops.value = res || []
    total.value = shops.value.length
  } catch {
    ElMessage.error('获取待审核店铺列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchPendingShops()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchPendingShops()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchPendingShops()
}

const handleSelectionChange = (rows: Shop[]) => {
  selectedRows.value = rows
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的店铺')
    return
  }
  try {
    await ElMessageBox.confirm(`确认通过选中的 ${selectedRows.value.length} 家店铺审核?`, '批量审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditShop(row.id, 'approved')
    }
    ElMessage.success('批量审核已通过')
    fetchPendingShops()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的店铺')
    return
  }
  try {
    await ElMessageBox.confirm(`确认拒绝选中的 ${selectedRows.value.length} 家店铺?`, '批量审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditShop(row.id, 'rejected')
    }
    ElMessage.success('批量已拒绝')
    fetchPendingShops()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleViewDetail = (row: Shop) => {
  selectedShop.value = row
  detailDialogVisible.value = true
}

const handleAudit = (row: Shop) => {
  selectedShop.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedShop.value) return
  try {
    await ElMessageBox.confirm('确认通过该店铺审核?', '审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    auditLoading.value = true
    await auditShop(selectedShop.value.id, 'approved')
    ElMessage.success('店铺审核已通过')
    fetchPendingShops()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  if (!selectedShop.value) return
  try {
    auditLoading.value = true
    await auditShop(selectedShop.value.id, 'rejected', rejectReason.value)
    ElMessage.success('已拒绝该店铺')
    fetchPendingShops()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch {
    ElMessage.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

onMounted(() => {
  fetchPendingShops()
})

    return { __jsx: () => (
<div className={"vs-oov255 audit-page"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >店铺审核</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"search-card"} shadow={"hover"}><div className={"search-bar"}><ElInput modelValue={searchKeyword.value} onUpdate={(v) => { searchKeyword.value = v }} placeholder={"搜索店铺名称"} prefixIcon={Search} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["max-width: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElButton type={"primary"} icon={Search} onClick={handleSearch}>搜索</ElButton>
<div className={"batch-actions"}><ElButton type={"success"} disabled={selectedRows.value?.length === 0} loading={auditLoading.value} onClick={handleBatchApprove}> 批量通过 </ElButton>
<ElButton type={"danger"} disabled={selectedRows.value?.length === 0} loading={auditLoading.value} onClick={handleBatchReject}> 批量拒绝 </ElButton></div></div></ElCard>
<ElCard className={"table-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span className={"title"}>店铺审核</span>
<ElButton type={"primary"} onClick={fetchPendingShops} loading={loading.value}> 刷新列表 </ElButton></div></>)}><ElTable data={shops.value} loading={loading.value} stripe={true} onSelectionChange={handleSelectionChange} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"店铺ID"} width={"80"} />
<ElTableColumn prop={"name"} label={"店铺名称"} min-width={"150"} />
<ElTableColumn prop={"applicant"} label={"申请人"} width={"120"} />
<ElTableColumn prop={"createTime"} label={"申请时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"280"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"success"} size={"small"} icon={Check} onClick={(e) => { handleAudit(row) }}> 审核通过 </ElButton>
<ElButton type={"danger"} size={"small"} icon={Close} onClick={(e) => { handleAudit(row) }}> 审核拒绝 </ElButton>
<ElButton type={"primary"} size={"small"} icon={View} onClick={(e) => { handleViewDetail(row) }}> 查看详情 </ElButton></>)} /></ElTable>
{total.value > 0 ? (<ElPagination currentPage={currentPage.value} pageSize={pageSize.value} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onSizeChange={handleSizeChange} onCurrentChange={handlePageChange} style={["margin-top: 20px; justify-content: flex-end;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : null}
{!loading.value && shops.value?.length === 0 ? (<ElEmpty description={"暂无待审核店铺"} />) : null}</ElCard>
<ElDialog modelValue={detailDialogVisible.value} onUpdate={(v) => { detailDialogVisible.value = v }} title={"店铺详情"} width={"600px"} vSlotFooter={() => (<><div className={"dialog-footer"}><ElButton onClick={(e) => { detailDialogVisible.value = false }}>关闭</ElButton>
<ElButton type={"success"} loading={auditLoading.value} onClick={handleApprove}> 审核通过 </ElButton>
<ElButton type={"danger"} loading={auditLoading.value} onClick={(e) => { handleAudit(selectedShop.value!) }}> 审核拒绝 </ElButton></div></>)}>{selectedShop.value ? (<div className={"shop-detail"}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"店铺ID"}>{selectedShop.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"店铺名称"}>{selectedShop.value?.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请人"}>{selectedShop.value?.applicant}</ElDescriptionsItem>
<ElDescriptionsItem label={"联系电话"}>{selectedShop.value?.applicantPhone || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"地址"} span={2}>{selectedShop.value?.address || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"描述"} span={2}>{selectedShop.value?.description || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请时间"} span={2}>{selectedShop.value?.createTime}</ElDescriptionsItem></ElDescriptions>
{selectedShop.value?.licenseImage ? (<div className={"license-section"}><h4 >营业执照</h4>
<ElImage src={selectedShop.value?.licenseImage} previewSrcList={[selectedShop.value?.licenseImage]} fit={"contain"} style={["max-width: 100%; max-height: 300px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>) : null}</div>) : null}</ElDialog>
<ElDialog modelValue={auditDialogVisible.value} onUpdate={(v) => { auditDialogVisible.value = v }} title={"店铺审核"} width={"600px"} vSlotFooter={() => (<><div className={"dialog-footer"}><ElButton onClick={(e) => { auditDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"success"} loading={auditLoading.value} onClick={handleApprove}> 通过 </ElButton>
<ElButton type={"danger"} loading={auditLoading.value} onClick={handleReject}> 拒绝 </ElButton></div></>)}>{selectedShop.value ? (<div className={"audit-content"}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"店铺ID"}>{selectedShop.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"店铺名称"}>{selectedShop.value?.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"申请人"}>{selectedShop.value?.applicant}</ElDescriptionsItem>
<ElDescriptionsItem label={"联系电话"}>{selectedShop.value?.applicantPhone || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"地址"} span={2}>{selectedShop.value?.address || '-'}</ElDescriptionsItem>
<ElDescriptionsItem label={"描述"} span={2}>{selectedShop.value?.description || '-'}</ElDescriptionsItem></ElDescriptions>
{selectedShop.value?.licenseImage ? (<div className={"license-section"}><h4 >营业执照</h4>
<ElImage src={selectedShop.value?.licenseImage} previewSrcList={[selectedShop.value?.licenseImage]} fit={"contain"} style={["max-width: 100%; max-height: 300px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>) : null}
<ElForm className={"reject-form"} label-position={"top"}><ElFormItem label={"拒绝原因"}><ElInput modelValue={rejectReason.value} onUpdate={(v) => { rejectReason.value = v }} type={"textarea"} rows={3} placeholder={"请输入拒绝原因（审核拒绝时必填）"} /></ElFormItem></ElForm></div>) : null}</ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
