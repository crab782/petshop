<template>
  <div class="merchant-application-home">
    <div class="header">
      <h1>商家入驻申请</h1>
      <p class="subtitle">选择适合您的商户类型，开启您的线上经营之旅</p>
    </div>

    <div class="type-cards">
      <el-row :gutter="24" justify="center">
        <el-col :xs="24" :sm="24" :md="8" :lg="8">
          <el-card
            class="type-card"
            shadow="hover"
            @click="goToApplication('individual')"
          >
            <div class="card-icon">
              <el-icon :size="48"><Shop /></el-icon>
            </div>
            <h3 class="card-title">个体工商户</h3>
            <p class="card-description">
              适合个人经营的小规模商家，如个人工作室、小店铺等
            </p>
            <el-divider />
            <div class="card-requirements">
              <h4>申请要求：</h4>
              <ul>
                <li>年满 18 周岁的中国公民</li>
                <li>具有完全民事行为能力</li>
                <li>提供有效身份证明</li>
                <li>有固定的经营场所</li>
              </ul>
            </div>
            <div class="card-footer">
              <el-button type="primary" round>立即申请</el-button>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="24" :sm="24" :md="8" :lg="8">
          <el-card
            class="type-card"
            shadow="hover"
            @click="goToApplication('enterprise')"
          >
            <div class="card-icon">
              <el-icon :size="48"><OfficeBuilding /></el-icon>
            </div>
            <h3 class="card-title">企业商户</h3>
            <p class="card-description">
              适合公司制企业，具有完整的组织架构和规范的管理制度
            </p>
            <el-divider />
            <div class="card-requirements">
              <h4>申请要求：</h4>
              <ul>
                <li>依法注册的企业法人</li>
                <li>提供营业执照</li>
                <li>提供法人身份证明</li>
                <li>有固定的经营场所</li>
                <li>具备相关经营许可证</li>
              </ul>
            </div>
            <div class="card-footer">
              <el-button type="primary" round>立即申请</el-button>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="24" :sm="24" :md="8" :lg="8">
          <el-card
            class="type-card"
            shadow="hover"
            @click="goToApplication('chain')"
          >
            <div class="card-icon">
              <el-icon :size="48"><Connection /></el-icon>
            </div>
            <h3 class="card-title">连锁品牌</h3>
            <p class="card-description">
              适合拥有多个门店的连锁品牌，统一管理，规模经营
            </p>
            <el-divider />
            <div class="card-requirements">
              <h4>申请要求：</h4>
              <ul>
                <li>拥有 2 家及以上直营门店</li>
                <li>具有统一的品牌形象</li>
                <li>提供品牌注册证明</li>
                <li>有完善的管理体系</li>
                <li>提供各门店经营资质</li>
              </ul>
            </div>
            <div class="card-footer">
              <el-button type="primary" round>立即申请</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="process-section">
      <h2>入驻流程</h2>
      <el-timeline class="process-timeline">
        <el-timeline-item
          v-for="(item, index) in processSteps"
          :key="index"
          :timestamp="item.timestamp"
          placement="top"
          :icon="item.icon"
          color="#409EFF"
        >
          <el-card>
            <h4>{{ item.title }}</h4>
            <p>{{ item.description }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </div>

    <div class="faq-section">
      <h2>常见问题</h2>
      <el-collapse>
        <el-collapse-item
          v-for="(faq, index) in faqs"
          :key="index"
          :title="faq.question"
          :name="index"
        >
          <p>{{ faq.answer }}</p>
        </el-collapse-item>
      </el-collapse>
    </div>

    <div class="action-bar">
      <el-button @click="goToStatus">查看申请进度</el-button>
      <el-button type="primary" @click="goToHome">返回首页</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Shop, OfficeBuilding, Connection, Clock, DocumentChecked, Check, Promotion } from '@element-plus/icons-vue'

const router = useRouter()

const processSteps = [
  {
    timestamp: '步骤 1',
    title: '选择商户类型',
    description: '根据您的实际情况选择合适的商户类型',
    icon: Clock,
  },
  {
    timestamp: '步骤 2',
    title: '填写申请信息',
    description: '如实填写商户信息和联系方式',
    icon: DocumentChecked,
  },
  {
    timestamp: '步骤 3',
    title: '提交审核',
    description: '提交申请后等待平台审核',
    icon: Promotion,
  },
  {
    timestamp: '步骤 4',
    title: '审核通过',
    description: '审核通过后即可登录商家后台',
    icon: Check,
  },
]

const faqs = [
  {
    question: '审核需要多长时间？',
    answer: '通常情况下，我们会在 1-3 个工作日内完成审核。如遇节假日或申请高峰期，审核时间可能会有所延长。',
  },
  {
    question: '申请被拒绝了怎么办？',
    answer: '如果申请被拒绝，您会收到拒绝原因的说明。您可以根据拒绝原因修改信息后重新提交申请。',
  },
  {
    question: '可以修改已提交的申请吗？',
    answer: '在审核通过之前，您可以撤回申请并修改信息后重新提交。审核通过后，如需修改信息请联系客服。',
  },
  {
    question: '入驻需要缴费吗？',
    answer: '入驻申请本身是免费的。平台会根据您选择的服务类型收取相应的服务费用，具体费用标准请咨询客服。',
  },
  {
    question: '如何查询申请进度？',
    answer: '您可以在"申请进度查询"页面查看您的申请状态和审核进度。',
  },
]

const goToApplication = (type: string) => {
  router.push(`/merchant/application/${type}`)
}

const goToStatus = () => {
  router.push('/merchant/application/status')
}

const goToHome = () => {
  router.push('/merchant/home')
}
</script>

<style scoped lang="scss">
.merchant-application-home {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;

  .header {
    text-align: center;
    margin-bottom: 48px;

    h1 {
      font-size: 32px;
      color: #303133;
      margin-bottom: 12px;
    }

    .subtitle {
      font-size: 16px;
      color: #909399;
    }
  }

  .type-cards {
    margin-bottom: 48px;

    .type-card {
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      height: 100%;

      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
      }

      .card-icon {
        color: #409EFF;
        margin-bottom: 16px;
      }

      .card-title {
        font-size: 20px;
        color: #303133;
        margin-bottom: 12px;
      }

      .card-description {
        font-size: 14px;
        color: #606266;
        margin-bottom: 16px;
      }

      .card-requirements {
        text-align: left;
        margin: 16px 0;

        h4 {
          font-size: 14px;
          color: #303133;
          margin-bottom: 8px;
        }

        ul {
          list-style: disc;
          padding-left: 20px;
          margin: 0;

          li {
            font-size: 13px;
            color: #606266;
            line-height: 1.8;
          }
        }
      }

      .card-footer {
        margin-top: 16px;
      }
    }
  }

  .process-section {
    margin-bottom: 48px;

    h2 {
      font-size: 24px;
      color: #303133;
      text-align: center;
      margin-bottom: 32px;
    }

    .process-timeline {
      max-width: 800px;
      margin: 0 auto;
    }
  }

  .faq-section {
    margin-bottom: 48px;

    h2 {
      font-size: 24px;
      color: #303133;
      text-align: center;
      margin-bottom: 32px;
    }

    :deep(.el-collapse) {
      max-width: 800px;
      margin: 0 auto;
    }
  }

  .action-bar {
    text-align: center;
    padding: 24px 0;
    border-top: 1px solid #EBEEF5;

    .el-button {
      margin: 0 8px;
    }
  }
}
</style>
