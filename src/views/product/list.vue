<template>
  <div class="page-product-list">
    <van-nav-bar title="商品列表" fixed left-arrow @click-left="$router.back()" />

    <div class="page-content">
      <!-- 搜索框 -->
      <div class="search-wrap">
        <van-search
          v-model="keyword"
          shape="round"
          placeholder="搜索商品"
          show-action
          background="#fff"
          @search="onSearch"
          @clear="onClear"
        >
          <template #action>
            <span class="search-action" @click="onSearch">搜索</span>
          </template>
        </van-search>
      </div>

      <!-- 骨架屏 -->
      <div v-if="firstLoading" class="skeleton-products">
        <div v-for="i in 6" :key="i" class="skeleton skeleton-card" />
      </div>

      <!-- 商品列表 -->
      <van-list
        v-else
        v-model:loading="listLoading"
        :finished="finished"
        finished-text="— 没有更多了 —"
        @load="onLoadMore"
      >
        <div class="product-grid">
          <div
            v-for="product in productList"
            :key="product.id"
            class="product-card hover-lift"
            @click="goDetail(product)"
          >
            <div class="card-img-wrap">
              <img :src="product.thumbImg" class="card-img" />
              <div class="card-badge" v-if="product.saleNum > 50">热销</div>
            </div>
            <div class="card-info">
              <p class="card-name text-ellipsis-2">{{ product.skuName }}</p>
              <div class="card-bottom">
                <span class="card-price">
                  <span class="price-symbol">¥</span>{{ product.salePrice }}
                </span>
                <span class="card-sold" v-if="product.saleNum">
                  <van-icon name="like-o" size="11" /> {{ formatSales(product.saleNum) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </van-list>

      <van-empty v-if="!firstLoading && !listLoading && !productList.length" description="暂无商品">
        <van-button round type="primary" @click="$router.back()">返回上一页</van-button>
      </van-empty>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getProductList } from '@/api/product'

const router = useRouter()
const route = useRoute()

// ---- 搜索关键字 ----
const keyword = ref(route.query.keyword || '')

// ---- 分类 ID ----
const categoryId = ref(route.query.categoryId || null)

// ---- 分页状态 ----
const page = ref(1)
const limit = 10
const productList = ref([])
const listLoading = ref(false)
const finished = ref(false)
const firstLoading = ref(true)

// ---- 生命周期 ----
onMounted(() => {
  // 手动触发首次加载，避免 van-list v-else 死锁
  onLoadMore()
})

// ---- 方法 ----

/** 构建搜索参数 */
function buildParams() {
  const params = {}
  if (keyword.value) params.keyword = keyword.value
  if (categoryId.value) {
    params.category1Id = categoryId.value
    params.category2Id = categoryId.value
    params.category3Id = categoryId.value
  }
  return params
}

/** 格式化销量 */
function formatSales(num) {
  if (!num) return '0'
  if (num >= 10000) return `${(num / 10000).toFixed(1)}万`
  return String(num)
}

/** 加载更多 */
async function onLoadMore() {
  listLoading.value = true
  try {
    const res = await getProductList(page.value, limit, buildParams())
    const list = res?.records || res?.list || res || []
    productList.value = page.value === 1 ? list : [...productList.value, ...list]
    page.value++

    if (res && typeof res.total === 'number') {
      finished.value = productList.value.length >= res.total
    } else {
      finished.value = list.length < limit
    }
  } catch {
    finished.value = true
  } finally {
    listLoading.value = false
    firstLoading.value = false
  }
}

/** 搜索 */
function onSearch() {
  page.value = 1
  productList.value = []
  finished.value = false
  firstLoading.value = true
  onLoadMore()
}

/** 清空搜索 */
function onClear() {
  keyword.value = ''
  page.value = 1
  productList.value = []
  finished.value = false
  firstLoading.value = true
  onLoadMore()
}

/** 跳转商品详情 */
function goDetail(product) {
  router.push(`/product/${product.id}`)
}
</script>

<style scoped>
.page-product-list {
  min-height: 100vh;
  background: #f5f6fa;
}

.page-content {
  padding-top: var(--nav-bar-height);
}

.search-wrap {
  position: sticky;
  top: var(--nav-bar-height);
  z-index: 10;
}

.search-action {
  color: var(--sp-primary);
  font-size: 14px;
  font-weight: 500;
}

/* ========== 骨架屏 ========== */
.skeleton-products {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 10px 14px;
}

.skeleton-card {
  height: 260px;
  border-radius: 12px;
}

/* ========== 商品网格 ========== */
.product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 10px 14px;
}

.product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-xs);
  cursor: pointer;
}

.card-img-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: #f8f8f8;
  overflow: hidden;
}

.card-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.product-card:active .card-img {
  transform: scale(1.05);
}

.card-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  background: linear-gradient(135deg, #ff6b00, #ff3d00);
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 4px;
}

.card-info {
  padding: 10px 10px 12px;
}

.card-name {
  font-size: 13px;
  color: #333;
  line-height: 1.5;
  margin-bottom: 8px;
  min-height: 38px;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-price {
  font-size: 17px;
  font-weight: 800;
  color: var(--sp-primary);
}

.price-symbol {
  font-size: 0.65em;
  font-weight: 600;
}

.card-sold {
  font-size: 11px;
  color: #bbb;
  display: flex;
  align-items: center;
  gap: 2px;
}
</style>
