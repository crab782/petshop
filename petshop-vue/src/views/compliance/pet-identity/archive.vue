<template>
  <div class="pet-archive-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">宠物电子档案</h2>
      <div class="header-actions">
        <el-button type="success" :loading="downloading" @click="handleDownload">
          <el-icon><Download /></el-icon>
          下载档案（PDF）
        </el-button>
        <el-button type="primary" @click="handlePrint">
          <el-icon><Printer /></el-icon>
          打印档案
        </el-button>
        <el-button @click="handleBack">
          <el-icon><ArrowLeft /></el-icon>
          返回详情
        </el-button>
      </div>
    </div>

    <el-row v-loading="loading" :gutter="20">
      <!-- 左侧：二维码/条形码和头像 -->
      <el-col :span="8">
        <el-card class="qr-card">
          <template #header>
            <span class="card-title">档案二维码</span>
          </template>
          <div class="qr-container">
            <!-- 二维码组件 -->
            <div v-if="archiveData.qrCode" class="qr-code">
              <img :src="archiveData.qrCode" alt="档案二维码" />
            </div>
            <div v-else class="qr-placeholder">
              <el-icon size="100" color="#dcdfe6">
                <QrCode />
              </el-icon>
              <p>二维码生成中</p>
            </div>
          </div>
          <div class="archive-number">
            <p>档案编号：{{ archiveData.archiveNumber || '暂无' }}</p>
          </div>
        </el-card>

        <!-- 宠物头像卡片 -->
        <el-card class="avatar-card" style="margin-top: 20px">
          <template #header>
            <span class="card-title">宠物照片</span>
          </template>
          <div class="avatar-container">
            <el-image
              v-if="petDetail.avatar"
              :src="petDetail.avatar"
              :preview-src-list="[petDetail.avatar]"
              style="width: 180px; height: 180px; border-radius: 10px"
              fit="cover"
            />
            <el-icon v-else size="100" color="#dcdfe6">
              <Avatar />
            </el-icon>
          </div>
        </el-card>

        <!-- 芯片信息卡片 -->
        <el-card class="chip-card" style="margin-top: 20px">
          <template #header>
            <span class="card-title">芯片信息</span>
          </template>
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="芯片编码">
              <span class="chip-code">{{ chipInfo.chipCode || '未录入' }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="芯片品牌">
              {{ chipInfo.brand || '未知' }}
            </el-descriptions-item>
            <el-descriptions-item label="植入时间">
              {{ chipInfo.implantTime || '未知' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- 右侧：详细信息 -->
      <el-col :span="16">
        <!-- 基本信息 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">基本信息</span>
              <el-tag type="success" effect="plain">电子档案</el-tag>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="宠物名称" :span="2">
              <span class="pet-name">{{ petDetail.name }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="宠物类型">
              <el-tag :type="getTypeTag(petDetail.type)">{{ petDetail.type }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="宠物品种">{{ petDetail.breed }}</el-descriptions-item>
            <el-descriptions-item label="宠物年龄">{{ petDetail.age }}岁</el-descriptions-item>
            <el-descriptions-item label="宠物性别">
              <el-tag :type="petDetail.gender === 'male' ? 'blue' : 'pink'">
                {{ petDetail.gender === 'male' ? '雄性' : '雌性' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="宠物颜色">{{ petDetail.color }}</el-descriptions-item>
            <el-descriptions-item label="宠物体重">{{ petDetail.weight }}kg</el-descriptions-item>
            <el-descriptions-item label="健康状态">
              <el-tag :type="getHealthStatusTag(petDetail.healthStatus)">
                {{ getHealthStatusText(petDetail.healthStatus) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="是否绝育">
              <el-tag :type="petDetail.neutered ? 'success' : 'info'">
                {{ petDetail.neutered ? '已绝育' : '未绝育' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="档案生成时间">
              {{ archiveData.generatedAt || '暂无' }}
            </el-descriptions-item>
          </el-descriptions>

          <div v-if="petDetail.description" class="description-section">
            <div class="section-label">宠物描述</div>
            <div class="section-content">
              {{ petDetail.description }}
            </div>
          </div>
        </el-card>

        <!-- 免疫记录 -->
        <el-card class="vaccination-card" style="margin-top: 20px">
          <template #header>
            <span class="card-title">免疫记录</span>
          </template>
          <el-table
            :data="vaccinationRecords"
            border
            stripe
            size="small"
            style="width: 100%"
          >
            <el-table-column prop="vaccineName" label="疫苗名称" width="150" />
            <el-table-column prop="vaccinationTime" label="接种时间" width="160" />
            <el-table-column prop="hospital" label="接种医院" width="180" />
            <el-table-column prop="nextVaccinationTime" label="下次接种时间" width="160" />
            <el-table-column prop="remark" label="备注" />
          </el-table>
          <div v-if="vaccinationRecords.length === 0" class="empty-data">
            <el-empty description="暂无免疫记录" :image-size="80" />
          </div>
        </el-card>

        <!-- 档案说明 -->
        <el-card class="notice-card" style="margin-top: 20px">
          <template #header>
            <span class="card-title">档案说明</span>
          </template>
          <div class="notice-content">
            <p>
              <el-icon><InfoFilled /></el-icon>
              本电子档案包含宠物的基本信息、芯片信息和免疫记录，是宠物身份的重要证明。
            </p>
            <p>
              <el-icon><InfoFilled /></el-icon>
              请妥善保管档案文件，建议定期更新免疫记录。
            </p>
            <p>
              <el-icon><InfoFilled /></el-icon>
              扫描二维码可快速查看宠物电子档案信息。
            </p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft,
  Download,
  Printer,
  Avatar,
  QrCode,
  InfoFilled
} from '@element-plus/icons-vue'
import {
  getPetIdentityDetail,
  getChipInfo,
  generateArchive,
  getVaccinationRecords,
  downloadArchive
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()
const route = useRoute()

// 加载状态
const loading = ref(false)
const downloading = ref(false)

// 宠物详情数据
const petDetail = ref<any>({
  id: '',
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: '',
  color: '',
  weight: 0,
  healthStatus: '',
  neutered: false,
  description: '',
  avatar: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: ''
})

// 档案数据
const archiveData = ref<any>({
  archiveNumber: '',
  qrCode: '',
  generatedAt: ''
})

// 免疫记录
const vaccinationRecords = ref<any[]>([])

/**
 * 获取宠物类型标签颜色
 */
const getTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    '猫': '',
    '狗': 'warning',
    '其他': 'info'
  }
  return typeMap[type] || ''
}

/**
 * 获取健康状态标签颜色
 */
const getHealthStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': 'success',
    'sick': 'danger',
    'recovering': 'warning'
  }
  return statusMap[status] || ''
}

/**
 * 获取健康状态文本
 */
const getHealthStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': '健康',
    'sick': '患病',
    'recovering': '康复中'
  }
  return statusMap[status] || status
}

/**
 * 加载宠物详情
 */
const loadPetDetail = async () => {
  const petId = route.query.id
  if (!petId) {
    ElMessage.error('宠物 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      petDetail.value = res.data
    } else {
      ElMessage.error(res.message || '获取宠物详情失败')
    }
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    ElMessage.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

/**
 * 加载芯片信息
 */
const loadChipInfo = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getChipInfo(petId)
    if (res.code === 0 && res.data) {
      chipInfo.value = res.data
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 加载档案数据
 */
const loadArchive = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await generateArchive(petId)
    if (res.code === 0) {
      archiveData.value = res.data
    }
  } catch (error) {
    console.error('获取档案数据失败:', error)
  }
}

/**
 * 加载免疫记录
 */
const loadVaccinationRecords = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getVaccinationRecords(petId)
    if (res.code === 0) {
      vaccinationRecords.value = res.data || []
    }
  } catch (error) {
    console.error('获取免疫记录失败:', error)
  }
}

/**
 * 下载档案（PDF）
 */
const handleDownload = async () => {
  const petId = route.query.id
  if (!petId) {
    ElMessage.error('宠物 ID 不能为空')
    return
  }

  downloading.value = true
  try {
    const blob = await downloadArchive(petId)
    // 创建下载链接
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `宠物档案_${petDetail.value.name}_${petId}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('档案下载成功')
  } catch (error) {
    console.error('下载档案失败:', error)
    ElMessage.error('下载档案失败')
  } finally {
    downloading.value = false
  }
}

/**
 * 打印档案
 */
const handlePrint = () => {
  window.print()
}

/**
 * 返回上一页
 */
const handleBack = () => {
  router.back()
}

// 组件挂载时加载数据
onMounted(() => {
  loadPetDetail()
  loadChipInfo()
  loadArchive()
  loadVaccinationRecords()
})
</script>

<style scoped lang="scss">
.pet-archive-container {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .page-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #303133;
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }
  }

  .card-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .qr-card {
    .qr-container {
      display: flex;
      justify-content: center;
      padding: 20px 0;

      .qr-code {
        img {
          width: 200px;
          height: 200px;
          object-fit: contain;
        }
      }

      .qr-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        color: #909399;

        p {
          margin: 0;
          font-size: 14px;
        }
      }
    }

    .archive-number {
      text-align: center;
      padding: 15px 0;
      border-top: 1px solid #ebeef5;

      p {
        margin: 0;
        font-size: 14px;
        color: #606266;
        font-weight: 600;
      }
    }
  }

  .avatar-card {
    .avatar-container {
      display: flex;
      justify-content: center;
      padding: 10px 0;
    }
  }

  .chip-card {
    .chip-code {
      font-family: 'Courier New', monospace;
      font-size: 14px;
      font-weight: 600;
      color: #409EFF;
    }
  }

  .info-card {
    .pet-name {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
    }

    .description-section {
      margin-top: 20px;

      .section-label {
        font-weight: 600;
        color: #606266;
        margin-bottom: 10px;
      }

      .section-content {
        padding: 15px;
        background-color: #f5f7fa;
        border-radius: 4px;
        color: #606266;
        line-height: 1.6;
      }
    }
  }

  .vaccination-card {
    .empty-data {
      padding: 20px 0;
    }
  }

  .notice-card {
    .notice-content {
      p {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin: 10px 0;
        color: #606266;
        font-size: 14px;
        line-height: 1.6;
      }
    }
  }
}

// 打印样式
@media print {
  .page-header,
  .header-actions {
    display: none !important;
  }

  .pet-archive-container {
    padding: 0;
  }

  .el-card {
    break-inside: avoid;
  }
}
</style>
