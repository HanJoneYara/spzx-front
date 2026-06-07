<template>
  <van-tabbar
    v-model="active"
    :fixed="true"
    :border="false"
    :safe-area-inset-bottom="true"
    active-color="var(--color-primary)"
    inactive-color="#999"
    class="custom-tabbar"
  >
    <van-tabbar-item
      v-for="item in tabItems"
      :key="item.name"
      :name="item.name"
      :badge="item.badge"
      @click="onTabClick(item.path)"
    >
      <template #icon="{ active: isActive }">
        <div class="tab-icon-wrap" :class="{ bounce: isActive }">
          <van-icon :name="item.icon" :size="22" />
        </div>
      </template>
      <span class="tab-label">{{ item.label }}</span>
    </van-tabbar-item>
  </van-tabbar>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCartStore } from '@/store/cart'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()

const active = ref('index')

const tabItems = computed(() => [
  { name: 'index', label: '首页', icon: 'home-o', path: '/index' },
  { name: 'category', label: '分类', icon: 'apps-o', path: '/category' },
  {
    name: 'cart',
    label: '购物车',
    icon: 'cart-o',
    path: '/cart',
    badge: cartStore.totalCount > 0 ? cartStore.totalCount : undefined
  },
  { name: 'user', label: '我的', icon: 'user-o', path: '/user' }
])

// 根据当前路由同步 tab 高亮
watch(
  () => route.path,
  (path) => {
    const matched = tabItems.value.find((item) => path.startsWith(item.path))
    if (matched) {
      active.value = matched.name
    }
  },
  { immediate: true }
)

function onTabClick(path) {
  router.replace(path)
}
</script>

<style scoped>
.custom-tabbar {
  height: var(--tab-bar-height);
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.tab-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform var(--transition-spring);
}

.tab-icon-wrap.bounce {
  animation: tabBounce 0.4s cubic-bezier(0.25, 0.8, 0.25, 1.2);
}

@keyframes tabBounce {
  0% { transform: scale(1); }
  30% { transform: scale(1.25); }
  60% { transform: scale(0.9); }
  100% { transform: scale(1); }
}

.tab-label {
  font-size: 10px;
  margin-top: 2px;
}
</style>
