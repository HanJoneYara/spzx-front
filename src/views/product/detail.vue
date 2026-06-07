<template>
  <div class="page-detail">
    <van-nav-bar fixed left-arrow @click-left="$router.back()">
      <template #title>
        <span class="nav-title">{{ activeNavTab === 'goods' ? '商品' : activeNavTab === 'detail' ? '详情' : '推荐' }}</span>
      </template>
      <template #right>
        <van-icon name="share-o" size="20" @click="onShare" />
      </template>
    </van-nav-bar>

    <!-- 骨架屏 -->
    <div v-if="loading" class="skeleton-wrap">
      <div class="skeleton skeleton-swipe" />
      <div class="skeleton skeleton-price-block" />
      <div class="skeleton skeleton-spec-block" />
    </div>

    <template v-else-if="productSku">
      <!-- ========== 商品轮播 ========== -->
      <div class="swipe-section">
        <van-swipe :autoplay="3000" indicator-color="var(--sp-primary)" class="detail-swipe" :duration="400" @change="onSwipeChange">
          <van-swipe-item v-for="(img, idx) in sliderUrlList" :key="idx">
            <img :src="img" class="swipe-img" @error="onImgError" />
          </van-swipe-item>
        </van-swipe>
        <div class="img-info" v-if="sliderUrlList.length">
          <span class="img-index">{{ currentImgIndex + 1 }}/{{ sliderUrlList.length }}</span>
        </div>
      </div>

      <!-- ========== 价格信息区 ========== -->
      <div class="price-section fade-in-up">
        <div class="price-main-row">
          <span class="sale-price">
            <span class="price-unit">¥</span>{{ currentSku.salePrice || productSku.salePrice }}
          </span>
          <span class="market-price" v-if="currentSku.marketPrice || productSku.marketPrice">
            原价 ¥{{ currentSku.marketPrice || productSku.marketPrice }}
          </span>
        </div>

        <h1 class="product-title">{{ productSku.skuName }}</h1>

        <div class="meta-row">
          <span class="meta-item" v-if="productSku.saleNum">
            <van-icon name="fire-o" color="#ff6b00" size="13" /> 已售{{ formatSales(productSku.saleNum) }}
          </span>
          <span class="meta-divider" v-if="productSku.saleNum">|</span>
          <span class="meta-item">
            <van-icon name="star-o" color="#ff976a" size="13" /> 好评率98%
          </span>
          <span class="meta-divider">|</span>
          <span class="meta-item">
            <van-icon name="shield-o" color="#07c160" size="13" /> 正品保障
          </span>
        </div>
      </div>

      <!-- ========== 优惠信息 ========== -->
      <div class="promo-card fade-in-up">
        <div class="promo-row" v-for="(promo, i) in promos" :key="i">
          <span class="promo-tag" :style="{ background: promo.color }">{{ promo.label }}</span>
          <span class="promo-text">{{ promo.text }}</span>
        </div>
      </div>

      <!-- ========== 规格选择 ========== -->
      <div class="spec-card fade-in-up" id="spec-section" v-if="specGroups.length">
        <h3 class="card-heading" @click="showSpecSheet = true">
          <span>选择规格</span>
          <span class="spec-summary">{{ specSummary || '请选择规格' }}</span>
          <van-icon name="arrow" size="14" color="#ccc" />
        </h3>
      </div>

      <!-- ========== Nav切换栏 ========== -->
      <div class="nav-tabs" ref="navTabsRef">
        <span
          v-for="tab in navTabs"
          :key="tab.key"
          class="nav-tab"
          :class="{ active: activeNavTab === tab.key }"
          @click="switchNavTab(tab.key)"
        >{{ tab.label }}</span>
      </div>

      <!-- ========== 商品详情图 ========== -->
      <div class="detail-section fade-in-up" v-if="detailsImageUrlList.length && activeNavTab === 'detail'">
        <img
          v-for="(img, idx) in detailsImageUrlList"
          :key="idx"
          :src="img"
          class="detail-img"
          loading="lazy"
          @error="onImgError"
        />
      </div>

      <!-- ========== 推荐商品 ========== -->
      <div class="recommend-section fade-in-up" v-if="activeNavTab === 'recommend'">
        <div class="recommend-grid">
          <div
            v-for="i in 4"
            :key="i"
            class="recommend-card"
            @click="goSearch"
          >
            <div class="rec-img-wrap">
              <img :src="`https://picsum.photos/seed/rec${i}/200/200`" class="rec-img" />
            </div>
            <p class="rec-name">精选好物推荐</p>
            <span class="rec-price">¥99.00</span>
          </div>
        </div>
      </div>

      <div class="bottom-placeholder" />
    </template>

    <van-empty v-else description="商品不存在" />

    <!-- ========== 底部操作栏 ========== -->
    <div class="action-bar" v-if="productSku">
      <div class="action-icons">
        <div class="action-icon tap-active" @click="goCart">
          <van-icon name="cart-o" size="22" />
          <span>购物车</span>
          <van-badge v-if="cartBadge" :content="cartBadge" :offset="[10, -2]" />
        </div>
        <div class="action-icon tap-active" @click="onToggleCollect">
          <van-icon :name="isCollected ? 'like' : 'like-o'" size="22" :color="isCollected ? '#ee0a24' : '#666'" />
          <span :style="{ color: isCollected ? '#ee0a24' : '#888' }">{{ isCollected ? '已收藏' : '收藏' }}</span>
        </div>
      </div>
      <button class="btn-cart tap-active" @click="onAddToCart">
        <van-icon name="cart-o" size="15" />
        <span>加入购物车</span>
      </button>
      <button class="btn-buy tap-active" :class="{ disabled: currentStock <= 0 }" :disabled="currentStock <= 0" @click="onBuyNow">
        立即购买
      </button>
    </div>

    <!-- ========== 规格选择弹层 ========== -->
    <van-action-sheet v-model:show="showSpecSheet" title="选择规格" :close-on-click-overlay="true">
      <div class="spec-sheet">
        <div v-for="group in specGroups" :key="group.name" class="spec-sheet-group">
          <span class="spec-sheet-name">{{ group.name }}</span>
          <div class="spec-sheet-values">
            <span
              v-for="val in group.values"
              :key="val"
              class="spec-sheet-value"
              :class="{ active: selectedSpecs[group.name] === val }"
              @click="onSpecSelect(group.name, val)"
            >{{ val }}</span>
          </div>
        </div>
        <button class="spec-confirm-btn tap-active" @click="showSpecSheet = false">确定</button>
      </div>
    </van-action-sheet>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import { getProductDetail } from '@/api/product'
import { addToCart } from '@/api/cart'
import { addCollect, cancelCollect, isCollected as checkCollected, recordBrowse } from '@/api/user'

const router = useRouter()
const route = useRoute()
const skuId = route.params.id

const loading = ref(true)
const productSku = ref(null)
const product = ref(null)
const sliderUrlList = ref([])
const detailsImageUrlList = ref([])
const specValueList = ref([])
const skuSpecValueMap = ref({})
const selectedSpecs = ref({})
const currentSku = ref({})
const cartBadge = ref(0)
const currentImgIndex = ref(0)
const showSpecSheet = ref(false)
const activeNavTab = ref('detail')
const isCollected = ref(false)

const navTabs = [
  { key: 'detail', label: '商品详情' },
  { key: 'recommend', label: '猜你喜欢' }
]

const promos = [
  { label: '优惠', text: '满99元包邮，满199减20', color: '#fff0f0' },
  { label: '服务', text: '正品保证 · 七天无理由 · 极速退款', color: '#f0f8ff' }
]

const currentStock = computed(() => currentSku.value.stockNum || productSku.value?.stockNum || 0)

/** 从 skuSpec JSON 字符串解析规格（兜底） */
function parseSkuSpecJson(jsonStr) {
  if (!jsonStr) return []
  try {
    const obj = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr
    const map = {}
    Object.keys(obj).forEach(key => {
      map[key] = new Set([String(obj[key])])
    })
    return Object.keys(map).map(name => ({ name, values: [...map[name]] }))
  } catch {
    return []
  }
}

const specGroups = computed(() => {
  // 优先使用 specValueList，其次 productSku.specValueList，最后尝试解析 productSku.skuSpec JSON
  let list = specValueList.value.length ? specValueList.value : (productSku.value?.specValueList || [])

  // 如果结构化列表为空，尝试从 skuSpec JSON 字符串解析
  if (!list || !list.length) {
    const skuSpec = productSku.value?.skuSpec
    if (skuSpec) return parseSkuSpecJson(skuSpec)
    return []
  }

  const map = {}
  list.forEach(item => {
    // 兼容多种字段名：specName/name/key/spec
    const groupName = item.specName || item.name || item.key || item.spec || item.groupName || '规格'

    // 兼容多种值字段名：valueName/value/val/v
    let valueText = item.valueName || item.value || item.val || item.v || item

    // 如果是对象（非字符串/数字），尝试提取可读字段
    if (typeof valueText === 'object' && valueText !== null) {
      valueText = valueText.valueName || valueText.value || valueText.name || valueText.val || JSON.stringify(valueText)
    }

    // 确保 key 和 value 都是字符串
    const key = String(groupName)
    const val = String(valueText)

    if (!map[key]) map[key] = new Set()
    map[key].add(val)
  })

  return Object.keys(map).map(name => ({ name, values: [...map[name]] }))
})

const specSummary = computed(() => {
  if (!specGroups.value.length) return ''
  return specGroups.value.map(g => `${g.name}:${selectedSpecs.value[g.name] || g.values[0]}`).join(' ')
})

onMounted(async () => {
  try {
    const res = await getProductDetail(skuId)
    productSku.value = res.productSku || {}
    product.value = res.product || {}
    sliderUrlList.value = res.sliderUrlList || []
    detailsImageUrlList.value = res.detailsImageUrlList || []
    specValueList.value = res.specValueList || []
    skuSpecValueMap.value = res.skuSpecValueMap || {}
    currentSku.value = { ...productSku.value }
    if (specValueList.value.length) initDefaultSpecs()

    // 异步记录浏览 + 检查收藏状态
    recordBrowse(skuId).catch(() => {})
    checkCollected(skuId).then(res => { isCollected.value = res === true }).catch(() => {})
  } catch { /* ignore */ } finally { loading.value = false }
})

function initDefaultSpecs() {
  const defaults = {}
  specValueList.value.forEach(item => {
    const groupName = item.specName || item.name || item.key || item.spec || item.groupName || '规格'
    const valueText = item.valueName || item.value || item.val || item.v
    if (groupName && !(groupName in defaults) && valueText) {
      defaults[groupName] = valueText
    }
  })
  selectedSpecs.value = defaults
}

function onSwipeChange(idx) { currentImgIndex.value = idx }
function onSpecSelect(specName, valueName) { selectedSpecs.value = { ...selectedSpecs.value, [specName]: valueName } }
function switchNavTab(key) { activeNavTab.value = key }

function formatSales(num) {
  if (!num) return '0'
  if (num >= 10000) return `${(num / 10000).toFixed(1)}万`
  return String(num)
}

function onImgError(e) { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%23f8f8f8" width="200" height="200"/><text x="100" y="105" text-anchor="middle" fill="%23ccc" font-size="14">暂无图片</text></svg>' }

async function onAddToCart() {
  try { await addToCart(skuId, 1); showToast({ message: '已加入购物车', icon: 'success' }) } catch { /* ignore */ }
}

function onBuyNow() {
  if (currentStock.value <= 0) { showToast('库存不足'); return }
  router.push(`/order/confirm?skuId=${skuId}&buyNow=1`)
}

async function onToggleCollect() {
  try {
    if (isCollected.value) {
      await cancelCollect(skuId)
      isCollected.value = false
      showToast('已取消收藏')
    } else {
      await addCollect(skuId)
      isCollected.value = true
      showToast('已加入收藏')
    }
  } catch { /* ignore */ }
}

function onShare() { showToast('分享功能开发中') }
function goCart() { router.push('/cart') }
function goSearch() { router.push('/product/list') }
</script>

<style scoped>
.page-detail { min-height: 100vh; background: #f5f6fa; }

/* 骨架屏 */
.skeleton-wrap { padding: 12px 0; }
.skeleton-swipe { width: 100%; height: 375px; margin-bottom: 10px; }
.skeleton-price-block { height: 160px; margin: 0 0 10px; }
.skeleton-spec-block { height: 80px; margin: 0 0 10px; }

.nav-title { font-size: 15px; }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }

/* ========== 轮播 ========== */
.swipe-section { padding-top: var(--nav-bar-height); position: relative; }
.detail-swipe { height: 375px; background: #fff; }
.swipe-img { display: block; width: 100%; height: 375px; object-fit: contain; background: #fff; }
.img-info { position: absolute; bottom: 12px; right: 12px; background: rgba(0,0,0,0.45); padding: 3px 12px; border-radius: 12px; }
.img-index { color: #fff; font-size: 12px; font-weight: 500; }

/* ========== 价格区 ========== */
.price-section { padding: 20px 14px 16px; background: #fff; }
.price-main-row { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.sale-price { font-size: 32px; font-weight: 800; color: var(--sp-primary); line-height: 1; }
.price-unit { font-size: 0.45em; font-weight: 600; vertical-align: super; }
.market-price { font-size: 13px; color: #ccc; text-decoration: line-through; }
.product-title { font-size: 16px; font-weight: 600; color: #1a1a1a; line-height: 1.5; margin-bottom: 10px; }
.meta-row { display: flex; align-items: center; gap: 6px; }
.meta-item { font-size: 12px; color: #999; display: flex; align-items: center; gap: 3px; }
.meta-divider { color: #eee; font-size: 12px; }

/* ========== 优惠卡 ========== */
.promo-card { margin: 10px 0; padding: 0 14px; background: #fff; padding-bottom: 14px; }
.promo-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; }
.promo-tag { padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 600; color: var(--sp-primary); }
.promo-text { font-size: 13px; color: #666; }

/* ========== 规格 ========== */
.spec-card { margin: 10px 0; padding: 16px 14px; background: #fff; cursor: pointer; }
.card-heading { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; color: #1a1a1a; }
.card-heading > span:first-child { flex-shrink: 0; }
.spec-summary { flex: 1; font-size: 13px; color: #999; font-weight: 400; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ========== Nav Tabs ========== */
.nav-tabs { display: flex; background: #fff; margin: 10px 0; padding: 0 14px; border-bottom: 1px solid #f5f5f5; position: sticky; top: var(--nav-bar-height); z-index: 9; }
.nav-tab { padding: 13px 20px 11px; font-size: 14px; color: #888; cursor: pointer; border-bottom: 2px solid transparent; transition: all 0.2s; }
.nav-tab.active { color: var(--sp-primary); font-weight: 600; border-bottom-color: var(--sp-primary); }

/* ========== 详情图 ========== */
.detail-section { margin: 10px 0; background: #fff; }
.detail-img { display: block; width: 100%; min-height: 120px; background: #fafafa; }

/* ========== 推荐 ========== */
.recommend-section { margin: 10px 0; padding: 16px 14px; background: #fff; }
.recommend-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.recommend-card { background: #fafafa; border-radius: 10px; overflow: hidden; cursor: pointer; padding-bottom: 10px; }
.rec-img-wrap { width: 100%; aspect-ratio: 1/1; overflow: hidden; }
.rec-img { width: 100%; height: 100%; object-fit: cover; }
.rec-name { font-size: 13px; color: #555; padding: 6px 10px 4px; }
.rec-price { font-size: 14px; font-weight: 700; color: var(--sp-primary); padding: 0 10px; }

.bottom-placeholder { height: 70px; }

/* ========== 底部操作栏 ========== */
.action-bar { position: fixed; left: 0; right: 0; bottom: 0; display: flex; align-items: center; height: 56px; background: rgba(255,255,255,0.96); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 -2px 16px rgba(0,0,0,0.06); z-index: 50; padding: 0 12px; padding-bottom: constant(safe-area-inset-bottom); padding-bottom: env(safe-area-inset-bottom); }
.action-icons { display: flex; gap: 4px; flex-shrink: 0; }
.action-icon { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 4px 10px; color: #888; font-size: 10px; cursor: pointer; position: relative; }
.btn-cart { display: flex; align-items: center; gap: 4px; height: 42px; padding: 0 20px; margin-left: 12px; border-radius: 21px; border: none; font-size: 14px; font-weight: 600; color: #fff; background: linear-gradient(135deg, #ff6b00, #ff8a33); cursor: pointer; flex-shrink: 0; }
.btn-cart:active { opacity: 0.9; transform: scale(0.97); }
.btn-buy { height: 42px; padding: 0 24px; margin-left: 8px; border-radius: 21px; border: none; font-size: 14px; font-weight: 700; color: #fff; background: linear-gradient(135deg, #ee0a24, #ff4757); cursor: pointer; box-shadow: 0 3px 12px rgba(238,10,36,0.25); flex-shrink: 0; }
.btn-buy:active { opacity: 0.9; transform: scale(0.97); }
.btn-buy.disabled, .btn-buy:disabled { opacity: 0.4; box-shadow: none; pointer-events: none; }

/* ========== 规格弹层 ========== */
.spec-sheet { padding: 0 20px 20px; }
.spec-sheet-group { margin-bottom: 16px; }
.spec-sheet-name { font-size: 14px; font-weight: 600; color: #333; display: block; margin-bottom: 10px; }
.spec-sheet-values { display: flex; flex-wrap: wrap; gap: 10px; }
.spec-sheet-value { padding: 8px 20px; border: 1.5px solid #e8e8e8; border-radius: 22px; font-size: 14px; color: #555; background: #fafafa; cursor: pointer; transition: all 0.2s; }
.spec-sheet-value.active { border-color: var(--sp-primary); color: var(--sp-primary); background: var(--color-primary-bg); font-weight: 600; box-shadow: 0 2px 8px rgba(255,107,0,0.1); }
.spec-confirm-btn { width: 100%; height: 44px; border: none; border-radius: 22px; font-size: 16px; font-weight: 700; color: #fff; background: linear-gradient(135deg, #ff6b00, #ff8a33); margin-top: 20px; cursor: pointer; }
.spec-confirm-btn:active { opacity: 0.9; }
</style>
