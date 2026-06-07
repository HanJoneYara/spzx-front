<template>
  <div class="page-index">
    <!-- ========== 顶部搜索栏 ========== -->
    <div class="search-bar">
      <div class="search-brand">
        <div class="brand-logo-wrap">
          <svg viewBox="0 0 40 40" class="brand-logo-svg">
            <defs>
              <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ff6b00"/>
                <stop offset="100%" stop-color="#ff3d00"/>
              </linearGradient>
            </defs>
            <circle cx="20" cy="20" r="18" fill="url(#logoGrad)"/>
            <text x="20" y="26" text-anchor="middle" fill="white" font-size="18" font-weight="bold">S</text>
          </svg>
        </div>
        <span class="brand-name gradient-text">尚品甄选</span>
      </div>
      <div class="search-box" @click="goSearch">
        <van-icon name="search" size="16" color="#999" />
        <span class="search-placeholder">搜索商品</span>
        <van-icon name="scan" size="16" color="#bbb" class="search-scan" />
      </div>
    </div>

    <!-- ========== 骨架屏 ========== -->
    <div v-if="loading" class="skeleton-wrap">
      <div class="skeleton banner-skeleton" />
      <div class="skeleton-grid">
        <div v-for="i in 8" :key="i" class="skeleton-grid-item">
          <div class="skeleton skeleton-circle" />
          <div class="skeleton skeleton-text-sm" />
        </div>
      </div>
      <div class="skeleton-products">
        <div v-for="i in 4" :key="i" class="skeleton skeleton-product-card" />
      </div>
    </div>

    <!-- ========== 页面主体 ========== -->
    <div v-else class="page-body">
      <!-- ========== Banner 轮播 ========== -->
      <div class="banner-section">
        <van-swipe :autoplay="3000" indicator-color="var(--sp-primary)" class="banner-swipe" :duration="600">
          <van-swipe-item v-for="(item, idx) in banners" :key="idx">
            <div class="banner-slide" :style="{ background: item.bg }">
              <img :src="item.img" class="banner-img" />
              <div class="banner-caption">
                <span class="banner-tag">{{ item.tag }}</span>
                <h3 class="banner-title">{{ item.title }}</h3>
                <p class="banner-sub">{{ item.sub }}</p>
              </div>
            </div>
          </van-swipe-item>
        </van-swipe>
      </div>

      <!-- ========== 分类宫格 ========== -->
      <div v-if="categoryGrid.length" class="category-section fade-in-up">
        <div class="section-label">
          <span class="label-diamond" />
          <span class="label-text">全部分类</span>
          <span class="label-diamond" />
        </div>
        <div class="category-grid">
          <div
            v-for="(item, idx) in categoryGrid"
            :key="item.id"
            class="category-cell"
            :style="{ animationDelay: `${idx * 0.04}s` }"
            @click="onCategoryClick(item)"
          >
            <div class="category-avatar" :style="{ background: categoryColors[idx] }">
              <img :src="item.imageUrl" class="category-img" @error="onImgError" />
            </div>
            <span class="category-name">{{ item.name }}</span>
          </div>
        </div>
      </div>

      <!-- ========== 限时抢购区 ========== -->
      <div class="flash-section fade-in-up" v-if="productSkuList.length">
        <div class="flash-header">
          <div class="flash-title-wrap">
            <span class="flash-icon">⚡</span>
            <h3 class="flash-title">限时抢购</h3>
            <div class="flash-countdown">
              <span class="countdown-block">{{ hours }}</span>
              <span class="countdown-sep">:</span>
              <span class="countdown-block">{{ minutes }}</span>
              <span class="countdown-sep">:</span>
              <span class="countdown-block">{{ seconds }}</span>
            </div>
          </div>
          <span class="flash-more" @click="goSearch">更多 <van-icon name="arrow" size="12" /></span>
        </div>
        <div class="flash-scroll">
          <div
            v-for="(product, idx) in productSkuList.slice(0, 6)"
            :key="product.id"
            class="flash-card tap-active"
            @click="onProductClick(product)"
          >
            <div class="flash-img-wrap">
              <img :src="product.thumbImg" class="flash-img" @error="onImgError" />
              <div class="flash-progress-bar">
                <div class="flash-progress-fill" :style="{ width: `${30 + (idx * 12)}%` }" />
              </div>
            </div>
            <span class="flash-price">¥{{ product.salePrice }}</span>
            <span class="flash-original" v-if="product.marketPrice">¥{{ product.marketPrice }}</span>
          </div>
        </div>
      </div>

      <!-- ========== 热销推荐 ========== -->
      <div v-if="productSkuList.length" class="product-section fade-in-up">
        <div class="section-header">
          <div class="section-title-wrap">
            <span class="section-dot" />
            <h3 class="section-title">热销推荐</h3>
            <span class="section-badge">HOT</span>
          </div>
          <span class="section-more" @click="goSearch">更多 <van-icon name="arrow" size="12" /></span>
        </div>
        <div class="product-waterfall">
          <div
            v-for="(product, idx) in productSkuList"
            :key="product.id"
            class="product-card hover-lift"
            :style="{ animationDelay: `${idx * 0.05}s` }"
            @click="onProductClick(product)"
          >
            <div class="product-img-wrap">
              <img :src="product.thumbImg" class="product-img" @error="onImgError" />
              <div class="product-badge" v-if="product.saleNum > 100">热卖</div>
              <div class="product-wishlist" @click.stop>
                <van-icon name="like-o" size="16" color="#999" />
              </div>
            </div>
            <div class="product-info">
              <p class="product-name text-ellipsis-2">{{ product.skuName }}</p>
              <div class="product-meta">
                <span class="product-price">
                  <span class="price-symbol">¥</span>{{ product.salePrice }}
                </span>
                <span class="product-sold">已售{{ formatSales(product.saleNum) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <van-empty v-if="!productSkuList.length" image="search" description="暂无商品" />
    </div>

    <!-- ========== 回到顶部 ========== -->
    <transition name="fade">
      <div v-show="showBackTop" class="back-top tap-active" @click="scrollToTop">
        <van-icon name="back-top" size="20" color="#fff" />
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import { getIndexData } from '../../api/product.js'

const router = useRouter()

// ---- 轮播数据（真实图片） ----
const banners = [
  {
    img: 'https://picsum.photos/seed/banner1/750/360',
    tag: '新品首发',
    title: '2026夏季新款',
    sub: '全场低至5折',
    bg: 'linear-gradient(135deg, #fff0f0, #ffe8e0)'
  },
  {
    img: 'https://picsum.photos/seed/banner2/750/360',
    tag: '限时特惠',
    title: '品牌日狂欢',
    sub: '满199减50',
    bg: 'linear-gradient(135deg, #f0f0ff, #e8eaff)'
  },
  {
    img: 'https://picsum.photos/seed/banner3/750/360',
    tag: '热卖爆款',
    title: '品质好物推荐',
    sub: '精选尖货低至9.9',
    bg: 'linear-gradient(135deg, #f5fff0, #e8ffe0)'
  }
]

// ---- 分类颜色 ----
const categoryColors = [
  '#fff3e8', '#e8f4fd', '#fde8ec', '#e8f8ef',
  '#f5f0ff', '#fff8e8', '#e8faff', '#f5e8f0'
]

// ---- 状态 ----
const loading = ref(true)
const categoryList = ref([])
const productSkuList = ref([])
const showBackTop = ref(false)

// ---- 倒计时 ----
const hours = ref('00')
const minutes = ref('00')
const seconds = ref('00')
let countdownTimer = null

// ---- 计算属性 ----
const categoryGrid = computed(() => categoryList.value.slice(0, 8))

// ---- 生命周期 ----
onMounted(() => {
  fetchIndexData()
  startCountdown()
  window.addEventListener('scroll', onPageScroll)
})
onUnmounted(() => {
  clearInterval(countdownTimer)
  window.removeEventListener('scroll', onPageScroll)
})

// ---- 方法 ----
async function fetchIndexData() {
  try {
    const res = await getIndexData()
    categoryList.value = res.categoryList || []
    productSkuList.value = res.productSkuList || []
  } catch { /* ignore */ } finally { loading.value = false }
}

/** 倒计时（模拟距结束） */
function startCountdown() {
  let total = 3 * 3600 + 45 * 60 + 30
  countdownTimer = setInterval(() => {
    if (total <= 0) total = 3 * 3600 + 45 * 60 + 30
    total--
    hours.value = String(Math.floor(total / 3600)).padStart(2, '0')
    minutes.value = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
    seconds.value = String(total % 60).padStart(2, '0')
  }, 1000)
}

function formatSales(num) {
  if (!num) return '0'
  if (num >= 10000) return `${(num / 10000).toFixed(1)}万`
  return String(num)
}

function onPageScroll() {
  showBackTop.value = window.scrollY > 400
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onImgError(e) {
  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%23f5f5f5" width="200" height="200"/><text x="100" y="105" text-anchor="middle" fill="%23ccc" font-size="14">暂无图片</text></svg>'
}

function goSearch() { router.push('/product/list') }
function onCategoryClick(item) { router.push({ path: '/product/list', query: { categoryId: item.id } }) }
function onProductClick(product) { router.push(`/product/${product.id}`) }
</script>

<style scoped>
.page-index { min-height: 100vh; background: #f5f6fa; padding-bottom: var(--tab-bar-height); }

/* ========== 骨架屏 ========== */
.skeleton-wrap { padding: 10px 14px; }
.banner-skeleton { width: 100%; height: 190px; border-radius: 16px; margin-bottom: 16px; }
.skeleton-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 20px 14px; background: #fff; border-radius: 14px; margin-bottom: 16px; }
.skeleton-grid-item { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.skeleton-circle { width: 52px; height: 52px; border-radius: 50%; }
.skeleton-text-sm { width: 48px; height: 12px; }
.skeleton-products { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.skeleton-product-card { height: 250px; border-radius: 12px; }

/* ========== 入场动画 ========== */
.fade-in-up { animation: fadeInUp 0.5s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* ========== 搜索栏 ========== */
.search-bar {
  position: sticky; top: 0; z-index: 99;
  display: flex; align-items: center; gap: 10px;
  padding: 8px 14px;
  background: rgba(255,255,255,0.93);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 1px 4px rgba(0,0,0,0.03);
}
.brand-logo-wrap { flex-shrink: 0; }
.brand-logo-svg { width: 32px; height: 32px; display: block; border-radius: 8px; box-shadow: 0 2px 8px rgba(255,107,0,0.2); }
.brand-name { font-size: 16px; font-weight: 800; flex-shrink: 0; }
.search-box { flex: 1; display: flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; background: #f5f6fa; border-radius: 18px; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; }
.search-box:active { border-color: var(--sp-primary); background: #fff; }
.search-placeholder { flex: 1; font-size: 13px; color: #bbb; }
.search-scan { flex-shrink: 0; }

/* ========== Banner 轮播 ========== */
.banner-section { padding: 12px 14px 0; }
.banner-swipe { border-radius: 18px; overflow: hidden; box-shadow: var(--shadow-md); }
.banner-slide { position: relative; height: 190px; display: flex; align-items: center; overflow: hidden; }
.banner-img { position: absolute; right: -10px; top: 50%; transform: translateY(-50%); width: 55%; height: 80%; object-fit: cover; border-radius: 12px; }
.banner-caption { position: relative; z-index: 1; padding: 0 20px; }
.banner-tag { display: inline-block; padding: 3px 10px; background: rgba(255,107,0,0.12); color: var(--sp-primary); font-size: 11px; font-weight: 600; border-radius: 4px; margin-bottom: 8px; }
.banner-title { font-size: 22px; font-weight: 800; color: #1a1a1a; margin-bottom: 4px; }
.banner-sub { font-size: 13px; color: #888; }

/* ========== 分类宫格 ========== */
.category-section { margin: 14px; background: #fff; border-radius: 16px; box-shadow: var(--shadow-xs); padding: 18px 8px 12px; }
.section-label { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 16px; }
.label-diamond { width: 6px; height: 6px; background: #ddd; border-radius: 1px; transform: rotate(45deg); }
.label-text { font-size: 15px; font-weight: 700; color: #333; letter-spacing: 2px; }
.category-grid { display: grid; grid-template-columns: repeat(4, 1fr); row-gap: 14px; }
.category-cell { display: flex; flex-direction: column; align-items: center; cursor: pointer; animation: fadeInScale 0.35s ease both; }
@keyframes fadeInScale { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
.category-avatar { width: 56px; height: 56px; border-radius: 50%; overflow: hidden; margin-bottom: 8px; padding: 3px; transition: transform 0.25s; }
.category-cell:active .category-avatar { transform: scale(1.12); }
.category-img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.category-name { font-size: 12px; color: #555; max-width: 64px; text-align: center; font-weight: 500; }

/* ========== 限时抢购 ========== */
.flash-section { margin: 0 14px 14px; padding: 16px; background: #fff; border-radius: 16px; box-shadow: var(--shadow-xs); }
.flash-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.flash-title-wrap { display: flex; align-items: center; gap: 8px; }
.flash-icon { font-size: 20px; }
.flash-title { font-size: 17px; font-weight: 700; color: #1a1a1a; }
.flash-countdown { display: flex; align-items: center; gap: 2px; margin-left: 8px; }
.countdown-block { width: 22px; height: 22px; background: #1a1a1a; color: #fff; font-size: 11px; font-weight: 700; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-family: monospace; }
.countdown-sep { font-size: 12px; color: #1a1a1a; font-weight: 700; }
.flash-more { font-size: 12px; color: #bbb; display: flex; align-items: center; gap: 2px; cursor: pointer; }
.flash-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 4px; }
.flash-card { flex-shrink: 0; width: 100px; text-align: center; cursor: pointer; }
.flash-img-wrap { width: 96px; height: 96px; border-radius: 12px; overflow: hidden; background: #f8f8f8; margin: 0 auto 8px; }
.flash-img { width: 100%; height: 100%; object-fit: cover; }
.flash-progress-bar { width: 80%; height: 3px; background: #f0f0f0; border-radius: 2px; margin: -12px auto 0; position: relative; z-index: 1; }
.flash-progress-fill { height: 100%; background: linear-gradient(90deg, #ff6b00, #ff3d00); border-radius: 2px; }
.flash-price { display: block; font-size: 14px; font-weight: 700; color: #ee0a24; }
.flash-original { font-size: 11px; color: #ccc; text-decoration: line-through; }

/* ========== 热销推荐 ========== */
.product-section { padding: 0 14px; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.section-title-wrap { display: flex; align-items: center; gap: 8px; }
.section-dot { width: 5px; height: 18px; background: var(--sp-primary); border-radius: 3px; }
.section-title { font-size: 18px; font-weight: 800; color: #1a1a1a; }
.section-badge { padding: 2px 6px; background: linear-gradient(135deg, #ff6b00, #ee0a24); color: #fff; font-size: 9px; font-weight: 700; border-radius: 3px; letter-spacing: 1px; }
.section-more { font-size: 12px; color: #bbb; display: flex; align-items: center; gap: 2px; cursor: pointer; }
.product-waterfall { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.product-card { background: #fff; border-radius: 14px; overflow: hidden; box-shadow: var(--shadow-xs); cursor: pointer; animation: fadeInUp 0.4s ease both; }
.product-img-wrap { position: relative; width: 100%; aspect-ratio: 1/1; background: #fafafa; overflow: hidden; }
.product-img { width: 100%; height: 100%; object-fit: contain; transition: transform 0.3s; }
.product-card:active .product-img { transform: scale(1.06); }
.product-badge { position: absolute; top: 8px; left: 8px; padding: 2px 8px; background: linear-gradient(135deg, #ff6b00, #ff3d00); color: #fff; font-size: 10px; font-weight: 600; border-radius: 4px; }
.product-wishlist { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,0.9); display: flex; align-items: center; justify-content: center; }
.product-info { padding: 10px 10px 14px; }
.product-name { font-size: 13px; color: #333; line-height: 1.5; margin-bottom: 8px; min-height: 38px; }
.product-meta { display: flex; align-items: center; justify-content: space-between; }
.product-price { font-size: 18px; font-weight: 800; color: var(--sp-primary); }
.price-symbol { font-size: 0.6em; font-weight: 600; }
.product-sold { font-size: 11px; color: #bbb; }

/* ========== 回到顶部 ========== */
.back-top { position: fixed; right: 14px; bottom: 90px; width: 40px; height: 40px; border-radius: 50%; background: rgba(255,107,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 50; box-shadow: 0 4px 12px rgba(255,107,0,0.3); cursor: pointer; transition: all 0.2s; }
.back-top:active { transform: scale(0.9); }
</style>
