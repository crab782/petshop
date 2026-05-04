<template>
  <view class="page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索分类"
      shape="round"
    />

    <view class="category-content">
      <view class="category-sidebar">
        <view
          v-for="(category, index) in categories"
          :key="category.id"
          class="category-item"
          :class="{ active: activeCategory === index }"
          @click="activeCategory = index"
        >
          <text>{{ category.name }}</text>
        </view>
      </view>

      <view class="category-main">
        <view class="sub-category-list">
          <view
            v-for="sub in currentSubCategories"
            :key="sub.id"
            class="sub-category-item"
            @click="handleSubCategoryClick(sub)"
          >
            <view class="sub-category-icon">
              <text class="emoji">{{ sub.icon || '🐾' }}</text>
            </view>
            <text class="sub-category-name">{{ sub.name }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const searchKeyword = ref('')
const activeCategory = ref(0)

const categories = ref([
  {
    id: 1,
    name: '宠物食品',
    children: [
      { id: 11, name: '狗粮', icon: '🐕' },
      { id: 12, name: '猫粮', icon: '🐱' },
      { id: 13, name: '零食', icon: '🍖' },
      { id: 14, name: '营养品', icon: '💊' }
    ]
  },
  {
    id: 2,
    name: '宠物用品',
    children: [
      { id: 21, name: '玩具', icon: '🎾' },
      { id: 22, name: '窝垫', icon: '🛏️' },
      { id: 23, name: '服饰', icon: '👔' },
      { id: 24, name: '清洁用品', icon: '🧴' }
    ]
  },
  {
    id: 3,
    name: '宠物服务',
    children: [
      { id: 31, name: '美容洗护', icon: '✂️' },
      { id: 32, name: '医疗服务', icon: '🏥' },
      { id: 33, name: '寄养服务', icon: '🏠' },
      { id: 34, name: '训练服务', icon: '🎓' }
    ]
  }
])

const currentSubCategories = computed(() => {
  return categories.value[activeCategory.value]?.children || []
})

const handleSubCategoryClick = (sub: any) => {
  if (activeCategory.value === 2) {
    uni.navigateTo({ url: `/pages/service/list?type=${sub.id}` })
  } else {
    uni.navigateTo({ url: `/pages/product/list?categoryId=${sub.id}` })
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.category-content {
  display: flex;
  height: calc(100vh - 54px);
}

.category-sidebar {
  width: 90px;
  background-color: #f7f8fa;
  overflow-y: auto;
}

.category-item {
  padding: 15px 10px;
  text-align: center;
  font-size: 14px;
  color: #666;
  background-color: #f7f8fa;

  &.active {
    background-color: #fff;
    color: #1989fa;
    font-weight: 500;
  }
}

.category-main {
  flex: 1;
  background-color: #fff;
  padding: 15px;
  overflow-y: auto;
}

.sub-category-list {
  display: flex;
  flex-wrap: wrap;
}

.sub-category-item {
  width: 33.33%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.sub-category-icon {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  background-color: #f7f8fa;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;

  .emoji {
    font-size: 24px;
  }
}

.sub-category-name {
  font-size: 12px;
  color: #333;
}
</style>
