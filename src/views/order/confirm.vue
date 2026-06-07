<template>
  <div class="page-confirm">
    <van-nav-bar title="确认订单" fixed placeholder left-arrow @click-left="$router.back()" />

    <van-loading v-if="loading" class="loading-wrap" type="spinner" size="32" color="var(--sp-primary)" />

    <template v-else>
      <!-- ========== 地址卡片 ========== -->
      <div class="address-card fade-in-up" @click="goAddress">
        <div class="addr-icon">
          <van-icon name="location-o" size="22" :color="selectedAddress ? 'var(--sp-primary)' : '#ccc'" />
        </div>
        <div class="addr-content" v-if="selectedAddress">
          <div class="addr-top">
            <span class="addr-name">{{ selectedAddress.name }}</span>
            <span class="addr-phone">{{ selectedAddress.phone }}</span>
            <span v-if="selectedAddress.isDefault === 1" class="addr-tag">默认</span>
          </div>
          <p class="addr-detail text-ellipsis">{{ selectedAddress.fullAddress || selectedAddress.address }}</p>
        </div>
        <span v-else class="addr-empty">请选择收货地址</span>
        <van-icon name="arrow" size="16" color="#ccc" />
      </div>

      <!-- ========== 空商品提示 ========== -->
      <div v-if="!orderItemList.length" class="empty-order fade-in-up">
        <van-empty description="暂无商品信息">
          <van-button round type="primary" @click="$router.back()">返回</van-button>
        </van-empty>
      </div>

      <!-- ========== 商品清单 ========== -->
      <template v-else>
        <div class="goods-card fade-in-up">
          <h3 class="card-title">商品清单</h3>
          <div v-for="item in orderItemList" :key="item.skuId" class="goods-item" @click="goDetail(item.skuId)">
            <div class="goods-img-wrap">
              <img :src="item.thumbImg" class="goods-img" @error="onImgError" />
            </div>
            <div class="goods-info">
              <p class="goods-name text-ellipsis-2">{{ item.skuName }}</p>
              <div class="goods-bottom">
                <span class="goods-price">¥{{ item.skuPrice || '0.00' }}</span>
                <span class="goods-qty">x{{ item.skuNum || 1 }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ========== 金额明细 ========== -->
        <div class="amount-card fade-in-up">
          <div class="amount-row">
            <span class="amount-label">商品总额</span>
            <span class="amount-value">¥{{ formatAmount(totalAmount) }}</span>
          </div>
          <div class="amount-row">
            <span class="amount-label">运费</span>
            <span class="amount-value free">免运费</span>
          </div>
          <div class="amount-divider" />
          <div class="amount-row amount-total-row">
            <span class="amount-label">实付金额</span>
            <span class="amount-value amount-total">¥{{ formatAmount(totalAmount) }}</span>
          </div>
        </div>
      </template>

      <div class="bottom-placeholder" />
    </template>

    <!-- ========== 底部提交栏 ========== -->
    <div class="submit-bar" v-if="!loading">
      <div class="submit-left">
        <span class="submit-label">合计：</span>
        <span class="submit-price">¥{{ formatAmount(totalAmount) }}</span>
      </div>
      <button
        class="submit-btn"
        :class="{ loading: submitting }"
        :disabled="submitting || !orderItemList.length"
        @click="onSubmit"
      >
        <van-loading v-if="submitting" size="16" color="#fff" />
        <span v-else>提交订单</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import { getTrade, buyNow, submitOrder } from '@/api/order'
import { getUserAddressList } from '@/api/user'

const router = useRouter()
const route = useRoute()

const loading = ref(true)
const submitting = ref(false)
const orderItemList = ref([])
const totalAmount = ref(0)
const addressList = ref([])
const selectedAddress = ref(null)

onMounted(async () => {
  await Promise.all([fetchTrade(), fetchAddressList()])
})

async function fetchTrade() {
  try {
    const skuId = route.query.skuId
    const res = skuId ? await buyNow(skuId) : await getTrade()
    orderItemList.value = res.orderItemList || []
    totalAmount.value = res.totalAmount || 0
  } catch { /* ignore */ }
}

async function fetchAddressList() {
  try {
    const res = await getUserAddressList()
    addressList.value = res || []
    const addrId = route.query.addressId
    if (addrId) {
      selectedAddress.value = addressList.value.find((a) => String(a.id) === String(addrId)) || null
    }
    if (!selectedAddress.value) {
      selectedAddress.value = addressList.value.find((a) => a.isDefault === 1) || addressList.value[0] || null
    }
  } catch { /* ignore */ } finally { loading.value = false }
}

/** 安全的金额格式化 */
function formatAmount(val) {
  const num = Number(val)
  return Number.isNaN(num) ? '0.00' : num.toFixed(2)
}

/** 图片加载失败兜底 */
function onImgError(e) {
  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%23f8f8f8" width="200" height="200"/><text x="100" y="105" text-anchor="middle" fill="%23ccc" font-size="14">暂无图片</text></svg>'
}

function goAddress() {
  router.push({ path: '/user/address', query: { from: 'confirm' } })
}

async function onSubmit() {
  if (!selectedAddress.value) { showToast('请选择收货地址'); return }
  if (orderItemList.value.length === 0) { showToast('暂无商品'); return }
  submitting.value = true
  try {
    const orderId = await submitOrder({
      orderItemList: orderItemList.value,
      userAddressId: selectedAddress.value.id,
      feightFee: 0,
      remark: ''
    })
    showToast('下单成功')
    router.replace(`/order/pay?orderId=${orderId}`)
  } catch { /* ignore */ } finally { submitting.value = false }
}

function goDetail(skuId) { router.push(`/product/${skuId}`) }
</script>

<style scoped>
.page-confirm { min-height: 100vh; background: #f5f6fa; padding-bottom: 70px; }
.loading-wrap { display: flex; justify-content: center; padding-top: 150px; }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
.fade-in-up:nth-child(2) { animation-delay: 0.05s; }
.fade-in-up:nth-child(3) { animation-delay: 0.1s; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }

/* 地址卡片 */
.address-card {
  display: flex; align-items: center; gap: 10px;
  margin: 12px 14px 10px; padding: 16px 14px;
  background: #fff; border-radius: 12px;
  box-shadow: var(--shadow-sm); cursor: pointer;
}
.addr-icon { flex-shrink: 0; }
.addr-content { flex: 1; min-width: 0; }
.addr-top { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
.addr-name { font-size: 15px; font-weight: 700; color: #1a1a1a; }
.addr-phone { font-size: 13px; color: #888; }
.addr-tag { padding: 1px 6px; font-size: 10px; color: var(--sp-primary); background: var(--color-primary-bg); border-radius: 3px; }
.addr-detail { font-size: 13px; color: #888; }
.addr-empty { flex: 1; font-size: 14px; color: #bbb; }

/* 商品清单 */
.goods-card { margin: 0 14px 10px; background: #fff; border-radius: 12px; box-shadow: var(--shadow-sm); padding: 14px 14px 0; }
.card-title { font-size: 15px; font-weight: 700; color: #1a1a1a; margin-bottom: 12px; }
.goods-item { display: flex; gap: 10px; padding: 12px 0; border-bottom: 1px solid #f8f8f8; cursor: pointer; }
.goods-item:last-child { border-bottom: none; }
.goods-img-wrap { width: 80px; height: 80px; border-radius: 10px; overflow: hidden; background: #f8f8f8; flex-shrink: 0; }
.goods-img { width: 100%; height: 100%; object-fit: contain; }
.goods-info { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; }
.goods-name { font-size: 14px; color: #333; line-height: 1.5; }
.goods-bottom { display: flex; align-items: center; justify-content: space-between; }
.goods-price { font-size: 15px; font-weight: 700; color: var(--sp-primary); }
.goods-qty { font-size: 13px; color: #aaa; }

/* 金额明细 */
.amount-card { margin: 0 14px 10px; background: #fff; border-radius: 12px; box-shadow: var(--shadow-sm); padding: 16px 14px; }
.amount-row { display: flex; align-items: center; justify-content: space-between; padding: 6px 0; }
.amount-label { font-size: 14px; color: #888; }
.amount-value { font-size: 14px; color: #333; font-weight: 500; }
.amount-value.free { color: #07c160; }
.amount-divider { height: 1px; background: #f0f0f0; margin: 12px 0; }
.amount-total-row .amount-label { font-size: 15px; color: #1a1a1a; font-weight: 600; }
.amount-total { font-size: 20px; font-weight: 800; color: var(--sp-primary) !important; }

.empty-order { padding-top: 60px; }

.bottom-placeholder { height: 70px; }

/* 提交栏 */
.submit-bar {
  position: fixed; left: 0; right: 0; bottom: 0;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 14px; height: 56px;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 -2px 12px rgba(0,0,0,0.06);
  z-index: 10;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
.submit-left { display: flex; align-items: baseline; }
.submit-label { font-size: 14px; color: #666; }
.submit-price { font-size: 20px; font-weight: 800; color: var(--sp-primary); }

.submit-btn {
  display: flex; align-items: center; gap: 6px;
  height: 40px; padding: 0 28px;
  background: linear-gradient(135deg, #ff6b00, #ff8a33);
  border: none; border-radius: 20px;
  font-size: 15px; font-weight: 700; color: #fff;
  cursor: pointer; box-shadow: 0 4px 12px rgba(255,107,0,0.3);
  transition: all var(--transition-fast);
}
.submit-btn:active { transform: scale(0.96); }
.submit-btn.loading { opacity: 0.8; }
.submit-btn:disabled { opacity: 0.7; }
</style>
