<template>
  <div class="medical-info">
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane label="疫苗信息" name="vaccine">
        <div class="filter-bar">
          <el-select v-model="vaccineFilter.petType" placeholder="选择宠物类型" clearable>
            <el-option label="狗" value="dog" />
            <el-option label="猫" value="cat" />
            <el-option label="其他" value="other" />
          </el-select>
          <el-input
            v-model="vaccineFilter.age"
            placeholder="宠物年龄（月）"
            style="width: 200px; margin-left: 10px"
            clearable
          />
          <el-button type="primary" @click="loadVaccines">查询</el-button>
        </div>

        <el-table v-loading="vaccineLoading" :data="vaccines" stripe>
          <el-table-column prop="name" label="疫苗名称" />
          <el-table-column prop="type" label="疫苗类型" />
          <el-table-column prop="age" label="接种年龄" />
          <el-table-column prop="interval" label="接种间隔" />
          <el-table-column prop="description" label="说明" />
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button link type="primary" @click="showVaccineDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="疾病信息" name="disease">
        <div class="filter-bar">
          <el-input
            v-model="diseaseFilter.keyword"
            placeholder="搜索疾病关键词"
            style="width: 300px"
            clearable
          />
          <el-select v-model="diseaseFilter.petType" placeholder="选择宠物类型" clearable style="margin-left: 10px">
            <el-option label="狗" value="dog" />
            <el-option label="猫" value="cat" />
          </el-select>
          <el-button type="primary" @click="loadDiseases">查询</el-button>
        </div>

        <el-table v-loading="diseaseLoading" :data="diseases" stripe>
          <el-table-column prop="name" label="疾病名称" />
          <el-table-column prop="category" label="疾病类型" />
          <el-table-column prop="symptoms" label="主要症状" />
          <el-table-column prop="severity" label="严重程度">
            <template #default="{ row }">
              <el-tag :type="getSeverityType(row.severity)">{{ row.severity }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button link type="primary" @click="showDiseaseDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="药品信息" name="drug">
        <div class="filter-bar">
          <el-input
            v-model="drugFilter.keyword"
            placeholder="搜索药品关键词"
            style="width: 300px"
            clearable
          />
          <el-select v-model="drugFilter.category" placeholder="选择药品分类" clearable style="margin-left: 10px">
            <el-option label="抗生素" value="antibiotic" />
            <el-option label="止痛药" value="painkiller" />
            <el-option label="维生素" value="vitamin" />
            <el-option label="其他" value="other" />
          </el-select>
          <el-button type="primary" @click="loadDrugs">查询</el-button>
        </div>

        <el-table v-loading="drugLoading" :data="drugs" stripe>
          <el-table-column prop="name" label="药品名称" />
          <el-table-column prop="category" label="药品分类" />
          <el-table-column prop="usage" label="用法用量" />
          <el-table-column prop="price" label="参考价格">
            <template #default="{ row }">
              ¥{{ row.price }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button link type="primary" @click="showDrugDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="医疗建议" name="advice">
        <div class="advice-form">
          <el-form :model="adviceForm" label-width="100px">
            <el-form-item label="宠物类型">
              <el-select v-model="adviceForm.petType" placeholder="选择宠物类型">
                <el-option label="狗" value="dog" />
                <el-option label="猫" value="cat" />
              </el-select>
            </el-form-item>
            <el-form-item label="宠物年龄">
              <el-input v-model="adviceForm.petAge" placeholder="输入宠物年龄（月）" />
            </el-form-item>
            <el-form-item label="症状描述">
              <el-input
                v-model="adviceForm.symptoms"
                type="textarea"
                :rows="4"
                placeholder="请详细描述宠物的症状"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="getMedicalAdvice" :loading="adviceLoading">
                获取建议
              </el-button>
            </el-form-item>
          </el-form>

          <div v-if="medicalAdvice" class="advice-result">
            <h4>医疗建议</h4>
            <div class="advice-content">
              <p><strong>可能疾病：</strong>{{ medicalAdvice.possibleDiseases }}</p>
              <p><strong>建议措施：</strong>{{ medicalAdvice.suggestions }}</p>
              <p><strong>注意事项：</strong>{{ medicalAdvice.precautions }}</p>
              <p v-if="medicalAdvice.recommendedVaccines">
                <strong>推荐疫苗：</strong>{{ medicalAdvice.recommendedVaccines }}
              </p>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="showDetailDialog" :title="detailTitle" width="600px">
      <div v-html="detailContent" class="detail-content"></div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const activeTab = ref('vaccine')

const vaccineFilter = reactive({
  petType: '',
  age: ''
})

const diseaseFilter = reactive({
  keyword: '',
  petType: ''
})

const drugFilter = reactive({
  keyword: '',
  category: ''
})

const adviceForm = reactive({
  petType: '',
  petAge: '',
  symptoms: ''
})

const vaccines = ref<any[]>([])
const diseases = ref<any[]>([])
const drugs = ref<any[]>([])
const medicalAdvice = ref<any>(null)

const vaccineLoading = ref(false)
const diseaseLoading = ref(false)
const drugLoading = ref(false)
const adviceLoading = ref(false)

const showDetailDialog = ref(false)
const detailTitle = ref('')
const detailContent = ref('')

const loadVaccines = async () => {
  vaccineLoading.value = true
  try {
    const response = await axios.get('/api/integration/medical/vaccines', {
      params: vaccineFilter
    })
    if (response.data.success) {
      vaccines.value = response.data.dataList || []
    }
  } catch (error) {
    ElMessage.error('加载疫苗信息失败')
    console.error('Failed to load vaccines:', error)
  } finally {
    vaccineLoading.value = false
  }
}

const loadDiseases = async () => {
  diseaseLoading.value = true
  try {
    const response = await axios.get('/api/integration/medical/diseases', {
      params: diseaseFilter
    })
    if (response.data.success) {
      diseases.value = response.data.dataList || []
    }
  } catch (error) {
    ElMessage.error('加载疾病信息失败')
    console.error('Failed to load diseases:', error)
  } finally {
    diseaseLoading.value = false
  }
}

const loadDrugs = async () => {
  drugLoading.value = true
  try {
    const response = await axios.get('/api/integration/medical/drugs', {
      params: drugFilter
    })
    if (response.data.success) {
      drugs.value = response.data.dataList || []
    }
  } catch (error) {
    ElMessage.error('加载药品信息失败')
    console.error('Failed to load drugs:', error)
  } finally {
    drugLoading.value = false
  }
}

const getMedicalAdvice = async () => {
  if (!adviceForm.symptoms) {
    ElMessage.warning('请输入症状描述')
    return
  }

  adviceLoading.value = true
  try {
    const response = await axios.post('/api/integration/medical/advice', adviceForm)
    if (response.data.success) {
      medicalAdvice.value = response.data.data
      ElMessage.success('获取医疗建议成功')
    }
  } catch (error) {
    ElMessage.error('获取医疗建议失败')
    console.error('Failed to get medical advice:', error)
  } finally {
    adviceLoading.value = false
  }
}

const showVaccineDetail = (vaccine: any) => {
  detailTitle.value = vaccine.name
  detailContent.value = `
    <p><strong>疫苗类型：</strong>${vaccine.type}</p>
    <p><strong>接种年龄：</strong>${vaccine.age}</p>
    <p><strong>接种间隔：</strong>${vaccine.interval}</p>
    <p><strong>说明：</strong>${vaccine.description}</p>
    <p><strong>注意事项：</strong>${vaccine.precautions || '无'}</p>
  `
  showDetailDialog.value = true
}

const showDiseaseDetail = (disease: any) => {
  detailTitle.value = disease.name
  detailContent.value = `
    <p><strong>疾病类型：</strong>${disease.category}</p>
    <p><strong>主要症状：</strong>${disease.symptoms}</p>
    <p><strong>治疗方法：</strong>${disease.treatment || '请咨询专业兽医'}</p>
    <p><strong>预防措施：</strong>${disease.prevention || '无'}</p>
  `
  showDetailDialog.value = true
}

const showDrugDetail = (drug: any) => {
  detailTitle.value = drug.name
  detailContent.value = `
    <p><strong>药品分类：</strong>${drug.category}</p>
    <p><strong>用法用量：</strong>${drug.usage}</p>
    <p><strong>参考价格：</strong>¥${drug.price}</p>
    <p><strong>适应症：</strong>${drug.indications || '无'}</p>
    <p><strong>注意事项：</strong>${drug.precautions || '无'}</p>
  `
  showDetailDialog.value = true
}

const handleTabChange = (tabName: string) => {
  if (tabName === 'vaccine' && vaccines.value.length === 0) {
    loadVaccines()
  } else if (tabName === 'disease' && diseases.value.length === 0) {
    loadDiseases()
  } else if (tabName === 'drug' && drugs.value.length === 0) {
    loadDrugs()
  }
}

const getSeverityType = (severity: string) => {
  const map: Record<string, any> = {
    '轻度': 'success',
    '中度': 'warning',
    '重度': 'danger'
  }
  return map[severity] || 'info'
}
</script>

<style scoped>
.medical-info {
  padding: 20px;
}

.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.advice-form {
  max-width: 600px;
}

.advice-result {
  margin-top: 30px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.advice-result h4 {
  margin-bottom: 16px;
  color: #303133;
}

.advice-content p {
  margin: 12px 0;
  line-height: 1.8;
  color: #606266;
}

.detail-content {
  line-height: 1.8;
}

.detail-content p {
  margin: 12px 0;
}
</style>
