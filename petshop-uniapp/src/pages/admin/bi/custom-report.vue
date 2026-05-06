<script setup lang="ts">
/**
 * 自定义报表页面
 * @description 报表设计器，支持字段选择、报表预览、导出
 */

import { ref, onMounted } from 'vue'
import {
  getCustomReportList,
  getCustomReportDetail,
  createCustomReport,
  updateCustomReport,
  deleteCustomReport,
  getReportData,
  exportReport,
  getAvailableDimensions,
  getAvailableMetrics
} from '@/api/admin-bi-advanced'
import type {
  CustomReport,
  CustomReportListParams,
  ReportColumn,
  ReportFilter,
  ReportSort,
  ReportDataSource,
  ReportDataResponse
} from '@/api/admin-bi-advanced'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'
import Textarea from '@/components/Textarea.vue'
import Select from '@/components/Select.vue'
import Modal from '@/components/Modal.vue'
import Badge from '@/components/Badge.vue'

const loading = ref(false)
const reportList = ref<CustomReport[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

/**
 * 报表设计器状态
 */
const showDesignerModal = ref(false)
const isEditMode = ref(false)
const designerForm = ref({
  id: '',
  name: '',
  description: '',
  type: 'table' as 'table' | 'chart',
  dataSource: 'orders' as ReportDataSource['type'],
  fields: [] as string[],
  columns: [] as ReportColumn[],
  filters: [] as ReportFilter[],
  sorts: [] as ReportSort[]
})

/**
 * 可用字段
 */
const availableFields = ref<string[]>([])

/**
 * 预览数据
 */
const previewData = ref<ReportDataResponse | null>(null)
const showPreviewModal = ref(false)

/**
 * 加载报表列表
 */
const loadReportList = async () => {
  try {
    loading.value = true
    const params: CustomReportListParams = {
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getCustomReportList(params)
    reportList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error('加载报表列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 打开创建对话框
 */
const handleOpenCreate = () => {
  isEditMode.value = false
  designerForm.value = {
    id: '',
    name: '',
    description: '',
    type: 'table',
    dataSource: 'orders',
    fields: [],
    columns: [],
    filters: [],
    sorts: []
  }
  availableFields.value = []
  showDesignerModal.value = true
  loadAvailableFields()
}

/**
 * 打开编辑对话框
 */
const handleOpenEdit = async (report: CustomReport) => {
  try {
    isEditMode.value = true
    const res = await getCustomReportDetail(report.id)
    const data = res.data
    designerForm.value = {
      id: data.id,
      name: data.name,
      description: data.description || '',
      type: data.type,
      dataSource: data.dataSource.type,
      fields: data.dataSource.fields,
      columns: data.columns,
      filters: data.filters || [],
      sorts: data.sorts || []
    }
    showDesignerModal.value = true
    loadAvailableFields()
  } catch (error) {
    console.error('加载报表详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 加载可用字段
 */
const loadAvailableFields = async () => {
  try {
    const [dimRes, metRes] = await Promise.all([
      getAvailableDimensions(designerForm.value.dataSource),
      getAvailableMetrics(designerForm.value.dataSource)
    ])
    availableFields.value = [...dimRes.data, ...metRes.data]
  } catch (error) {
    console.error('加载字段失败:', error)
    // 默认字段
    availableFields.value = ['id', 'name', 'count', 'amount', 'createdAt']
  }
}

/**
 * 切换字段
 */
const handleToggleField = (field: string) => {
  const index = designerForm.value.fields.indexOf(field)
  if (index > -1) {
    designerForm.value.fields.splice(index, 1)
    designerForm.value.columns = designerForm.value.columns.filter(c => c.field !== field)
  } else {
    designerForm.value.fields.push(field)
    designerForm.value.columns.push({
      field,
      name: field,
      visible: true,
      formatType: 'text'
    })
  }
}

/**
 * 保存报表
 */
const handleSaveReport = async () => {
  if (!designerForm.value.name) {
    uni.showToast({
      title: '请输入报表名称',
      icon: 'none'
    })
    return
  }

  if (designerForm.value.fields.length === 0) {
    uni.showToast({
      title: '请至少选择一个字段',
      icon: 'none'
    })
    return
  }

  try {
    loading.value = true
    const data = {
      name: designerForm.value.name,
      description: designerForm.value.description,
      type: designerForm.value.type,
      dataSource: {
        type: designerForm.value.dataSource,
        fields: designerForm.value.fields
      },
      columns: designerForm.value.columns,
      filters: designerForm.value.filters,
      sorts: designerForm.value.sorts
    }

    if (isEditMode.value) {
      await updateCustomReport(designerForm.value.id, data)
    } else {
      await createCustomReport(data)
    }

    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
    showDesignerModal.value = false
    loadReportList()
  } catch (error) {
    console.error('保存报表失败:', error)
    uni.showToast({
      title: '保存失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 删除报表
 */
const handleDelete = async (report: CustomReport) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除报表"${report.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await deleteCustomReport(report.id)
          uni.showToast({
            title: '删除成功',
            icon: 'success'
          })
          loadReportList()
        } catch (error) {
          console.error('删除报表失败:', error)
          uni.showToast({
            title: '删除失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

/**
 * 预览报表
 */
const handlePreview = async (report: CustomReport) => {
  try {
    loading.value = true
    const res = await getReportData({
      reportId: report.id
    })
    previewData.value = res.data
    showPreviewModal.value = true
  } catch (error) {
    console.error('加载预览数据失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 导出报表
 */
const handleExport = async (report: CustomReport) => {
  try {
    loading.value = true
    const url = await exportReport({
      reportId: report.id,
      format: 'excel'
    })

    // 下载文件
    uni.downloadFile({
      url,
      success: (res) => {
        if (res.statusCode === 200) {
          // #ifdef APP-PLUS
          plus.io.openURL(res.tempFilePath)
          // #endif
          // #ifdef H5
          const link = document.createElement('a')
          link.href = res.tempFilePath
          link.download = `${report.name}_${Date.now()}.xlsx`
          link.click()
          // #endif

          uni.showToast({
            title: '导出成功',
            icon: 'success'
          })
        }
      }
    })
  } catch (error) {
    console.error('导出失败:', error)
    uni.showToast({
      title: '导出失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 格式化值
 */
const formatValue = (value: any, formatType?: string) => {
  if (value === null || value === undefined) return '-'
  
  switch (formatType) {
    case 'currency':
      return `¥${Number(value).toLocaleString()}`
    case 'percentage':
      return `${(Number(value) * 100).toFixed(2)}%`
    case 'number':
      return Number(value).toLocaleString()
    default:
      return value
  }
}

onMounted(() => {
  loadReportList()
})
</script>

<template>
  <view class="custom-report-page">
    <!-- 操作按钮 -->
    <Card class="action-card">
      <Button type="primary" @click="handleOpenCreate">创建报表</Button>
    </Card>

    <!-- 报表列表 -->
    <view class="report-list">
      <view
        v-for="report in reportList"
        :key="report.id"
        class="report-card"
      >
        <view class="report-header">
          <text class="report-title">{{ report.name }}</text>
          <Badge :type="report.type === 'table' ? 'primary' : 'success'">
            {{ report.type === 'table' ? '表格' : '图表' }}
          </Badge>
        </view>
        <view class="report-content">
          <view class="report-row" v-if="report.description">
            <text class="report-label">描述:</text>
            <text class="report-value">{{ report.description }}</text>
          </view>
          <view class="report-row">
            <text class="report-label">数据源:</text>
            <text class="report-value">{{ report.dataSource.type }}</text>
          </view>
          <view class="report-row">
            <text class="report-label">字段数:</text>
            <text class="report-value">{{ report.columns.length }}</text>
          </view>
          <view class="report-row">
            <text class="report-label">创建时间:</text>
            <text class="report-value">{{ report.createdAt }}</text>
          </view>
        </view>
        <view class="report-actions">
          <Button type="default" size="small" @click="handlePreview(report)">
            预览
          </Button>
          <Button type="success" size="small" @click="handleExport(report)">
            导出
          </Button>
          <Button type="primary" size="small" @click="handleOpenEdit(report)">
            编辑
          </Button>
          <Button type="danger" size="small" @click="handleDelete(report)">
            删除
          </Button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="reportList.length === 0 && !loading" class="empty-state">
        <text class="empty-text">暂无报表</text>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-more">
      <text>加载中...</text>
    </view>

    <!-- 报表设计器对话框 -->
    <Modal
      v-model:visible="showDesignerModal"
      :title="isEditMode ? '编辑报表' : '创建报表'"
      width="95%"
    >
      <view class="designer-content">
        <view class="form-item">
          <text class="form-label">报表名称 *</text>
          <Input v-model="designerForm.name" placeholder="请输入报表名称" />
        </view>
        <view class="form-item">
          <text class="form-label">描述</text>
          <Textarea v-model="designerForm.description" placeholder="请输入描述" :rows="2" />
        </view>
        <view class="form-item">
          <text class="form-label">报表类型</text>
          <Select
            :options="[
              { label: '表格', value: 'table' },
              { label: '图表', value: 'chart' }
            ]"
            v-model="designerForm.type"
          />
        </view>
        <view class="form-item">
          <text class="form-label">数据源</text>
          <Select
            :options="[
              { label: '用户', value: 'users' },
              { label: '订单', value: 'orders' },
              { label: '商品', value: 'products' },
              { label: '服务', value: 'services' },
              { label: '商家', value: 'merchants' },
              { label: '收入', value: 'revenue' }
            ]"
            v-model="designerForm.dataSource"
            @change="loadAvailableFields"
          />
        </view>
        <view class="form-item">
          <text class="form-label">字段选择</text>
          <view class="field-selector">
            <view
              v-for="field in availableFields"
              :key="field"
              :class="['field-item', designerForm.fields.includes(field) ? 'selected' : '']"
              @click="handleToggleField(field)"
            >
              <text>{{ field }}</text>
            </view>
          </view>
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showDesignerModal = false">取消</Button>
        <Button type="primary" @click="handleSaveReport" :loading="loading">保存</Button>
      </view>
    </Modal>

    <!-- 预览对话框 -->
    <Modal v-model:visible="showPreviewModal" title="报表预览" width="95%">
      <view v-if="previewData" class="preview-content">
        <scroll-view scroll-x class="table-scroll">
          <view class="data-table">
            <view class="table-header">
              <view
                v-for="(column, index) in previewData.columns"
                :key="index"
                class="table-header-cell"
              >
                {{ column.name }}
              </view>
            </view>
            <view class="table-body">
              <view
                v-for="(row, rowIndex) in previewData.data"
                :key="rowIndex"
                class="table-row"
              >
                <view
                  v-for="(column, colIndex) in previewData.columns"
                  :key="colIndex"
                  class="table-cell"
                >
                  {{ formatValue(row[column.field], column.formatType) }}
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showPreviewModal = false">关闭</Button>
      </view>
    </Modal>
  </view>
</template>

<style scoped>
.custom-report-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* 操作卡片 */
.action-card {
  margin-bottom: 24rpx;
}

/* 报表列表 */
.report-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.report-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.report-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.report-content {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.report-row {
  display: flex;
  gap: 16rpx;
}

.report-label {
  font-size: 28rpx;
  color: #999999;
  min-width: 160rpx;
}

.report-value {
  font-size: 28rpx;
  color: #333333;
  flex: 1;
}

.report-actions {
  display: flex;
  gap: 16rpx;
  justify-content: flex-end;
  flex-wrap: wrap;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80rpx 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 加载状态 */
.loading-more {
  text-align: center;
  padding: 24rpx;
  color: #999999;
  font-size: 28rpx;
}

/* 设计器内容 */
.designer-content {
  padding: 24rpx 0;
}

.form-item {
  margin-bottom: 24rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 12rpx;
  font-weight: 500;
}

.field-selector {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  max-height: 400rpx;
  overflow-y: auto;
}

.field-item {
  padding: 16rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #666666;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.field-item.selected {
  background-color: #1989fa;
  color: #ffffff;
}

/* 预览内容 */
.preview-content {
  padding: 24rpx 0;
}

.table-scroll {
  width: 100%;
  max-height: 600rpx;
}

.data-table {
  min-width: 100%;
  border-collapse: collapse;
}

.table-header {
  display: flex;
  background-color: #f5f5f5;
  position: sticky;
  top: 0;
}

.table-header-cell {
  padding: 24rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  border: 1rpx solid #e0e0e0;
  min-width: 200rpx;
  text-align: center;
}

.table-body {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: flex;
}

.table-cell {
  padding: 24rpx;
  font-size: 28rpx;
  color: #333333;
  border: 1rpx solid #e0e0e0;
  min-width: 200rpx;
  text-align: center;
}

/* 对话框底部 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #e0e0e0;
}
</style>
