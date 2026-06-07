<template>
  <div class="page-category">
    <van-nav-bar title="分类" fixed>
      <template #right>
        <van-icon name="search" size="20" @click="$router.push('/product/list')" />
      </template>
    </van-nav-bar>

    <div class="page-content">
      <!-- 骨架屏 -->
      <div v-if="loading" class="skeleton-wrap">
        <div class="skeleton-sidebar">
          <div v-for="i in 8" :key="i" class="skeleton skeleton-sidebar-item" />
        </div>
        <div class="skeleton-content">
          <div v-for="i in 6" :key="i" class="skeleton skeleton-sub-item" />
        </div>
      </div>

      <template v-else-if="categoryTree.length">
        <!-- 左侧一级分类 -->
        <div class="sidebar">
          <div
            v-for="item in categoryTree"
            :key="item.id"
            class="sidebar-item"
            :class="{ active: activeId === item.id }"
            @click="onCategoryChange(item)"
          >
            <span class="sidebar-text">{{ item.name }}</span>
          </div>
        </div>

        <!-- 右侧二级分类 -->
        <div class="content">
          <div class="sub-header" v-if="activeCategory.imageUrl && !activeCategory._imgFailed">
            <img :src="activeCategory.imageUrl" class="sub-banner" @error="onBannerError(activeCategory)" />
          </div>

          <div class="sub-grid" v-if="currentSubCategories.length">
            <div
              v-for="(sub, idx) in currentSubCategories"
              :key="sub.id"
              class="sub-cell tap-active"
              :style="{ animationDelay: `${idx * 0.03}s` }"
              @click="onSubCategoryClick(sub)"
            >
              <!-- 图片加载正常 -->
              <div class="sub-img-wrap" v-if="!sub._imgFailed">
                <img
                  :src="sub.imageUrl"
                  class="sub-img"
                  @error="onSubImgError(sub)"
                />
              </div>
              <!-- 图片加载失败 → SVG 占位图 -->
              <div
                v-else
                class="sub-img-wrap sub-img-placeholder"
                :style="{ background: getCategoryColor(sub.id) }"
              >
                <span class="sub-img-emoji">{{ getCategoryEmoji(sub.id) }}</span>
              </div>
              <span class="sub-name">{{ sub.name }}</span>
            </div>
          </div>

          <van-empty v-if="!currentSubCategories.length && !loading" description="暂无子分类" />
        </div>
      </template>

      <van-empty v-else description="暂无分类数据" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCategoryTree } from '@/api/product'

const router = useRouter()

// ---- 分类emoji图标库 ----
const categoryEmojis = ['👗', '👟', '👜', '💄', '📱', '💻', '🏠', '🍜', '🎮', '📚', '🎧', '⌚', '🧸', '🍷', '⚽', '🚗', '🌸', '💎', '🎂', '✈️']
const categoryColors = [
  'linear-gradient(135deg, #fff0f0, #ffe0e0)',
  'linear-gradient(135deg, #f0f4ff, #e0e8ff)',
  'linear-gradient(135deg, #fff8f0, #ffe8d0)',
  'linear-gradient(135deg, #f5f0ff, #ece0ff)',
  'linear-gradient(135deg, #f0faf5, #e0f5e8)',
  'linear-gradient(135deg, #fff0f5, #ffe0ea)',
  'linear-gradient(135deg, #f0f8ff, #d8eeff)',
  'linear-gradient(135deg, #fef9f0, #fdf0d8)',
]

function getCategoryEmoji(id) {
  const idx = (id || 0) % categoryEmojis.length
  return categoryEmojis[idx]
}

function getCategoryColor(id) {
  const idx = (id || 0) % categoryColors.length
  return categoryColors[idx]
}

// ---- 状态 ----
const loading = ref(true)
const categoryTree = ref([])
const activeId = ref(null)

// ---- 当前选中的一级分类 ----
const activeCategory = computed(() => {
  return categoryTree.value.find((item) => item.id === activeId.value) || categoryTree.value[0] || {}
})

// ---- 当前二级分类列表 ----
const currentSubCategories = computed(() => {
  return (activeCategory.value.children || []).map(sub => {
    // 兼容：如果 imageUrl 为空/null/undefined，标记为加载失败
    if (!sub.imageUrl || sub.imageUrl === 'null' || sub.imageUrl === 'undefined') {
      sub._imgFailed = true
    }
    return sub
  })
})

// ---- 生命周期 ----
onMounted(async () => {
  try {
    const res = await getCategoryTree()
    categoryTree.value = (res || []).map(cat => {
      // 预处理一级分类图片
      if (!cat.imageUrl || cat.imageUrl === 'null') cat._imgFailed = true
      // 预处理二级分类图片
      if (cat.children) {
        cat.children = cat.children.map(sub => {
          if (!sub.imageUrl || sub.imageUrl === 'null') sub._imgFailed = true
          return sub
        })
      }
      return cat
    })
    if (categoryTree.value.length) activeId.value = categoryTree.value[0].id
  } catch { /* ignore */ } finally { loading.value = false }
})

// ---- 方法 ----
function onCategoryChange(item) {
  activeId.value = item.id
}

function onSubCategoryClick(item) {
  router.push({ path: '/product/list', query: { categoryId: item.id } })
}

function onBannerError(cat) {
  cat._imgFailed = true
}

function onSubImgError(sub) {
  sub._imgFailed = true
}
</script>

<style scoped>
.page-category {
  min-height: 100vh;
  background: var(--bg-color);
}

.page-content {
  display: flex;
  height: calc(100vh - var(--nav-bar-height));
  padding-top: var(--nav-bar-height);
}

/* ========== 骨架屏 ========== */
.skeleton-wrap {
  display: flex; width: 100%; padding: 12px; gap: 12px;
}
.skeleton-sidebar {
  width: 85px; display: flex; flex-direction: column; gap: 8px; padding: 6px 0;
}
.skeleton-sidebar-item { height: 40px; border-radius: 8px; }
.skeleton-content {
  flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
}
.skeleton-sub-item { height: 100px; border-radius: 10px; }

/* ========== 左侧边栏 ========== */
.sidebar {
  width: 90px; background: #f8f8f8; overflow-y: auto; flex-shrink: 0;
}
.sidebar-item {
  padding: 15px 8px; text-align: center; cursor: pointer;
  position: relative; transition: all var(--transition-normal);
}
.sidebar-text { font-size: 13px; color: #888; font-weight: 500; transition: all var(--transition-normal); }
.sidebar-item.active { background: #fff; }
.sidebar-item.active .sidebar-text { color: var(--sp-primary); font-weight: 700; font-size: 14px; }
.sidebar-item.active::before {
  content: ''; position: absolute; left: 0; top: 50%;
  transform: translateY(-50%); width: 3px; height: 20px;
  background: var(--sp-primary); border-radius: 0 3px 3px 0;
}

/* ========== 右侧内容 ========== */
.content { flex: 1; overflow-y: auto; background: #fff; }

.sub-header { padding: 12px; }
.sub-banner {
  width: 100%; height: 85px; object-fit: cover; border-radius: 12px;
  background: linear-gradient(135deg, #f8f8f8, #f0f0f0);
}

.sub-grid {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 6px; padding: 0 10px 12px;
}

.sub-cell {
  display: flex; flex-direction: column; align-items: center;
  padding: 10px 4px; cursor: pointer;
  animation: fadeInScale 0.35s ease both;
  border-radius: 12px; transition: background var(--transition-fast);
}
.sub-cell:active { background: #fafafa; }

@keyframes fadeInScale {
  from { opacity: 0; transform: scale(0.85); }
  to   { opacity: 1; transform: scale(1); }
}

/* 正常图片 */
.sub-img-wrap {
  width: 68px; height: 68px; border-radius: 50%;
  overflow: hidden; background: #f5f6fa;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: transform var(--transition-normal);
}
.sub-cell:active .sub-img-wrap { transform: scale(1.08); }

.sub-img { width: 100%; height: 100%; object-fit: cover; }

/* 占位图（图片加载失败时） */
.sub-img-placeholder {
  display: flex; align-items: center; justify-content: center;
}
.sub-img-emoji { font-size: 28px; }

.sub-name {
  font-size: 11px; color: #555; text-align: center;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  max-width: 72px; font-weight: 500;
}
</style>
