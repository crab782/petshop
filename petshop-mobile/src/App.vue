<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { useUserStore } from '@/stores/user'
import { useOfflineStore } from '@/stores/offline'

onLaunch(() => {
  console.log('App Launch')
  const userStore = useUserStore()
  userStore.initToken()
  
  const offlineStore = useOfflineStore()
  offlineStore.checkNetwork()
})

onShow(() => {
  console.log('App Show')
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">
@import 'uview-plus/index.scss';

page {
  background-color: #f8f8f8;
  font-size: 28rpx;
  color: #333;
}

.container {
  padding: 20rpx;
}

.text-primary {
  color: #5677fc;
}

.text-muted {
  color: #999;
}

.bg-white {
  background-color: #fff;
}

.mb-10 {
  margin-bottom: 20rpx;
}

.mb-20 {
  margin-bottom: 40rpx;
}

.flex {
  display: flex;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
