<template>
  <div class="page-order-list">
    <van-nav-bar title="我的订单" fixed left-arrow @click-left="$router.back()" />

    <div class="page-content">
      <van-tabs v-model:active="activeTab" sticky offset-top="46" @change="onTabChange" color="var(--sp-primary)" title-active-color="var(--sp-primary)">
        <van-tab v-for="tab in tabs" :key="tab.value" :title="tab.label" :name="tab.value" />
      </van-tabs>

      <!-- 订单列表 -->
      <van-list v-model:loading="listLoading" :finished="finished" finished-text="— 没有更多了 —" @load="onLoadMore">
        <div v-if="orderList.length" class="order-list fade-in-up">
          <div v-for="order in orderList" :key="order.id || order.orderNo" class="order-card">
            <div class="order-header">
              <span class="order-no">订单号：{{ order.orderNo }}</span>
              <span class="order-status" :style="{ color: statusColor(order.orderStatus) }">{{ statusText(order.orderStatus) }}</span>
            </div>
            <div v-for="item in (order.orderItemList || [])" :key="item.skuId" class="order-item" @click="goDetail(order)">
              <div class="item-img-wrap"><img :src="item.thumbImg" class="item-img" /></div>
              <div class="item-info">
                <p class="item-name text-ellipsis-2">{{ item.skuName }}</p>
                <div class="item-bottom">
                  <span class="item-price">¥{{ item.skuPrice }}</span>
                  <span class="item-qty">x{{ item.skuNum }}</span>
                </div>
              </div>
            </div>
            <div class="order-footer">
              <span class="order-total-label">共{{ orderItemCount(order) }}件 合计：</span>
              <span class="order-total">¥{{ order.totalAmount?.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </van-list>

      <van-empty v-if="!listLoading && !orderList.length" description="暂无订单" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getOrderList } from '@/api/order'

const router = useRouter()
const tabs = [
  { label: '全部', value: '' }, { label: '待付款', value: '0' },
  { label: '待发货', value: '1' }, { label: '待收货', value: '2' }, { label: '已完成', value: '3' }
]
const activeTab = ref('')
const page = ref(1)
const limit = 10
const orderList = ref([])
const listLoading = ref(false)
const finished = ref(false)

async function onLoadMore() {
  listLoading.value = true
  try {
    const orderStatus = activeTab.value !== '' ? Number(activeTab.value) : undefined
    const res = await getOrderList(page.value, limit, orderStatus)
    const list = res?.records || res?.list || res || []
    orderList.value = page.value === 1 ? list : [...orderList.value, ...list]
    page.value++
    finished.value = (res && typeof res.total === 'number') ? orderList.value.length >= res.total : list.length < limit
  } catch { finished.value = true } finally { listLoading.value = false }
}

function onTabChange() { page.value = 1; orderList.value = []; finished.value = false; onLoadMore() }
function orderItemCount(order) { return (order.orderItemList || []).reduce((sum, item) => sum + (item.skuNum || 1), 0) }
function statusText(status) { const map = { 0: '待付款', 1: '待发货', 2: '待收货', 3: '已完成', 4: '已取消' }; return map[status] || '未知' }
function statusColor(status) { const map = { 0: '#ff976a', 1: '#1989fa', 2: '#07c160', 3: '#999', 4: '#ccc' }; return map[status] || '#999' }
function goDetail(order) { /* 可扩展 */ }
</script>

<style scoped>
.page-order-list { min-height: 100vh; background: #f5f6fa; }
.page-content { padding-top: var(--nav-bar-height); }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

.order-list { padding: 10px 14px; }
.order-card { background: #fff; border-radius: 12px; box-shadow: var(--shadow-xs); margin-bottom: 12px; overflow: hidden; }
.order-header { display: flex; align-items: center; justify-content: space-between; padding: 14px; border-bottom: 1px solid #f8f8f8; }
.order-no { font-size: 13px; color: #888; }
.order-status { font-size: 13px; font-weight: 600; }

.order-item { display: flex; gap: 10px; padding: 12px 14px; border-bottom: 1px solid #fafafa; cursor: pointer; }
.order-item:last-of-type { border-bottom: none; }
.item-img-wrap { width: 76px; height: 76px; border-radius: 10px; overflow: hidden; background: #f8f8f8; flex-shrink: 0; }
.item-img { width: 100%; height: 100%; object-fit: contain; }
.item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; }
.item-name { font-size: 14px; color: #333; line-height: 1.5; }
.item-bottom { display: flex; align-items: center; justify-content: space-between; }
.item-price { font-size: 15px; font-weight: 700; color: var(--sp-primary); }
.item-qty { font-size: 12px; color: #bbb; }

.order-footer { display: flex; align-items: center; justify-content: flex-end; padding: 12px 14px; border-top: 1px solid #fafafa; background: #fcfcfc; }
.order-total-label { font-size: 13px; color: #888; }
.order-total { font-size: 17px; font-weight: 800; color: var(--sp-primary); }
</style>
