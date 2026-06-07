<template>
  <router-view v-slot="{ Component, route }">
    <transition :name="route.meta.transition || 'page-slide'" mode="out-in">
      <keep-alive :include="cachedViews">
        <component :is="Component" :key="route.fullPath" />
      </keep-alive>
    </transition>
  </router-view>
  <TabBar v-if="showTabBar" />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TabBar from '@/components/TabBar.vue'

const route = useRoute()

// 需要缓存的页面组件名
const cachedViews = ['Index', 'Category', 'Cart', 'UserCenter']

// 根据路由 meta 控制 TabBar 显隐
const showTabBar = computed(() => route.meta.showTabBar ?? false)
</script>

<style>
#app {
  position: relative;
  min-height: 100vh;
  padding-bottom: var(--tab-bar-height);
  background: var(--bg-color);
}
</style>
