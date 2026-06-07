<template>
  <div class="page-pay">
    <van-nav-bar title="确认支付" fixed left-arrow @click-left="onBack" />

    <van-loading v-if="loading" class="loading-wrap" type="spinner" size="32" color="var(--sp-primary)" />

    <template v-else-if="orderInfo">
      <!-- ========== 支付金额 ========== -->
      <div class="amount-header">
        <p class="amount-label-text">应付金额</p>
        <p class="amount-value">
          <span class="amount-symbol">¥</span>{{ formatAmount(orderInfo.totalAmount) }}
        </p>
      </div>

      <!-- ========== 订单信息 ========== -->
      <div class="info-card fade-in-up">
        <div class="info-row">
          <span class="info-label">订单编号</span>
          <span class="info-value">{{ orderInfo.orderNo }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">创建时间</span>
          <span class="info-value">{{ orderInfo.createTime }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">商品数量</span>
          <span class="info-value">{{ totalCount }}件</span>
        </div>
      </div>

      <!-- ========== 支付方式 ========== -->
      <div class="pay-card fade-in-up">
        <h3 class="card-title">选择支付方式</h3>
        <div
          class="pay-method"
          :class="{ active: payMethod === 'alipay' }"
          @click="payMethod = 'alipay'"
        >
          <div class="pay-icon alipay-icon">
            <span class="pay-icon-text">支</span>
          </div>
          <div class="pay-info">
            <span class="pay-name">支付宝</span>
            <span class="pay-desc">推荐支付宝用户使用</span>
          </div>
          <van-icon :name="payMethod === 'alipay' ? 'checked' : 'circle'" size="20"
            :color="payMethod === 'alipay' ? 'var(--sp-primary)' : '#ddd'" />
        </div>
        <div
          class="pay-method"
          :class="{ active: payMethod === 'wechat' }"
          @click="payMethod = 'wechat'"
        >
          <div class="pay-icon wechat-icon">
            <van-icon name="wechat" size="22" color="#fff" />
          </div>
          <div class="pay-info">
            <span class="pay-name">微信支付</span>
            <span class="pay-desc">推荐微信用户使用</span>
          </div>
          <van-icon :name="payMethod === 'wechat' ? 'checked' : 'circle'" size="20"
            :color="payMethod === 'wechat' ? 'var(--sp-primary)' : '#ddd'" />
        </div>
      </div>

      <!-- ========== 商品清单 ========== -->
      <div class="goods-card fade-in-up">
        <h3 class="card-title">商品清单</h3>
        <div v-for="item in (orderInfo.orderItemList || [])" :key="item.skuId" class="goods-item">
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

      <div class="bottom-placeholder" />
    </template>

    <!-- ========== 底部支付按钮 ========== -->
    <div class="pay-bar" v-if="orderInfo">
      <div class="pay-bar-left">
        <span class="pay-bar-label">实付：</span>
        <span class="pay-bar-price">¥{{ formatAmount(orderInfo.totalAmount) }}</span>
      </div>
      <button class="pay-btn tap-active" :class="{ loading: paying }" :disabled="paying" @click="onPay">
        <van-loading v-if="paying" size="16" color="#fff" />
        <span v-else>立即支付</span>
      </button>
    </div>

    <!-- ========== 支付成功弹窗 ========== -->
    <van-overlay :show="showSuccess" :duration="0">
      <div class="success-modal">
        <div class="success-icon">
          <van-icon name="checked" size="32" color="#fff" />
        </div>
        <h2 class="success-title">支付成功</h2>
        <p class="success-amount">¥{{ formatAmount(orderInfo?.totalAmount) }}</p>
        <button class="success-btn tap-active" @click="goOrderList">查看订单</button>
        <span class="success-back" @click="goHome">返回首页</span>
      </div>
    </van-overlay>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { getOrderDetail, alipayDirectPay } from '@/api/order'

const router = useRouter()
const route = useRoute()

const loading = ref(true)
const paying = ref(false)
const showSuccess = ref(false)
const orderInfo = ref(null)
const payMethod = ref('alipay')

const totalCount = computed(() => {
  return (orderInfo.value?.orderItemList || []).reduce((sum, item) => sum + (item.skuNum || 1), 0)
})

onMounted(async () => {
  const orderId = route.query.orderId
  if (!orderId) {
    showToast('订单不存在')
    router.replace('/order/list')
    return
  }
  try {
    const res = await getOrderDetail(orderId)
    orderInfo.value = res || null
  } catch { /* ignore */ } finally { loading.value = false }
})

function formatAmount(val) {
  const num = Number(val)
  return Number.isNaN(num) ? '0.00' : num.toFixed(2)
}

function onImgError(e) {
  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%23f8f8f8" width="200" height="200"/><text x="100" y="105" text-anchor="middle" fill="%23ccc" font-size="14">无图</text></svg>'
}

async function onPay() {
  paying.value = true
  try {
    // 模拟支付处理过程
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 调用后端虚拟支付接口
    await alipayDirectPay(orderInfo.value.orderNo)

    showSuccess.value = true
  } catch {
    showToast('支付失败，请重试')
  } finally {
    paying.value = false
  }
}

function goOrderList() {
  router.replace('/order/list')
}

function goHome() {
  router.replace('/index')
}

function onBack() {
  showConfirmDialog({
    title: '提示',
    message: '确定要离开吗？订单已生成，可在订单列表中继续支付',
    confirmButtonColor: 'var(--sp-primary)'
  }).then(() => {
    router.replace('/order/list')
  }).catch(() => {})
}
</script>

<style scoped>
.page-pay { min-height: 100vh; background: #f5f6fa; }
.loading-wrap { display: flex; justify-content: center; padding-top: 180px; }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
.fade-in-up:nth-child(2) { animation-delay: 0.05s; }
.fade-in-up:nth-child(3) { animation-delay: 0.1s; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }

/* ========== 金额区 ========== */
.amount-header {
  background: linear-gradient(160deg, #ff6b00, #e5470a);
  padding: 36px 20px 30px; text-align: center;
  margin-top: var(--nav-bar-height);
}
.amount-label-text { font-size: 14px; color: rgba(255,255,255,0.8); margin-bottom: 8px; }
.amount-value { font-size: 40px; font-weight: 800; color: #fff; }
.amount-symbol { font-size: 0.5em; vertical-align: super; margin-right: 2px; }

/* ========== 订单信息 ========== */
.info-card {
  margin: 12px 14px 10px; background: #fff; border-radius: 12px;
  box-shadow: var(--shadow-xs); padding: 0 14px;
}
.info-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 0; border-bottom: 1px solid #f8f8f8;
}
.info-row:last-child { border-bottom: none; }
.info-label { font-size: 14px; color: #888; }
.info-value { font-size: 14px; color: #333; }

/* ========== 支付方式 ========== */
.pay-card { margin: 0 14px 10px; background: #fff; border-radius: 12px; box-shadow: var(--shadow-xs); padding: 16px 14px; }
.card-title { font-size: 15px; font-weight: 700; color: #1a1a1a; margin-bottom: 14px; }
.pay-method {
  display: flex; align-items: center; gap: 12px; padding: 14px;
  border-radius: 10px; margin-bottom: 10px; cursor: pointer;
  border: 2px solid transparent; transition: all var(--transition-fast);
}
.pay-method.active { border-color: var(--sp-primary); background: var(--color-primary-bg); }
.pay-method:last-child { margin-bottom: 0; }
.pay-icon { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.alipay-icon { background: linear-gradient(135deg, #1677ff, #0958d9); }
.wechat-icon { background: linear-gradient(135deg, #07c160, #06ad56); }
.pay-icon-text { color: #fff; font-size: 18px; font-weight: 700; }
.pay-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.pay-name { font-size: 15px; font-weight: 600; color: #333; }
.pay-desc { font-size: 12px; color: #bbb; }

/* ========== 商品清单 ========== */
.goods-card { margin: 0 14px 10px; background: #fff; border-radius: 12px; box-shadow: var(--shadow-xs); padding: 14px 14px 0; }
.goods-item { display: flex; gap: 10px; padding: 12px 0; border-bottom: 1px solid #f8f8f8; }
.goods-item:last-child { border-bottom: none; }
.goods-img-wrap { width: 72px; height: 72px; border-radius: 8px; overflow: hidden; background: #f8f8f8; flex-shrink: 0; }
.goods-img { width: 100%; height: 100%; object-fit: contain; }
.goods-info { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; }
.goods-name { font-size: 13px; color: #333; line-height: 1.5; }
.goods-bottom { display: flex; align-items: center; justify-content: space-between; }
.goods-price { font-size: 14px; font-weight: 600; color: var(--sp-primary); }
.goods-qty { font-size: 12px; color: #bbb; }

.bottom-placeholder { height: 80px; }

/* ========== 支付按钮 ========== */
.pay-bar {
  position: fixed; left: 0; right: 0; bottom: 0;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 14px; height: 56px;
  background: rgba(255,255,255,0.96);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 -2px 12px rgba(0,0,0,0.06); z-index: 10;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
.pay-bar-left { display: flex; align-items: baseline; }
.pay-bar-label { font-size: 14px; color: #888; }
.pay-bar-price { font-size: 22px; font-weight: 800; color: var(--sp-primary); }

.pay-btn {
  display: flex; align-items: center; gap: 6px;
  height: 42px; padding: 0 36px;
  background: linear-gradient(135deg, #ff6b00, #ff8a33);
  border: none; border-radius: 21px;
  font-size: 16px; font-weight: 700; color: #fff;
  cursor: pointer; box-shadow: 0 4px 16px rgba(255,107,0,0.3);
}
.pay-btn:active { transform: scale(0.97); }
.pay-btn.loading { opacity: 0.8; }

/* ========== 成功弹窗 ========== */
.success-modal {
  position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
  background: #fff; border-radius: 20px; padding: 40px 32px 32px;
  text-align: center; width: 300px; box-shadow: 0 16px 48px rgba(0,0,0,0.15);
}
.success-icon {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, #07c160, #06ad56);
  display: inline-flex; align-items: center; justify-content: center;
  margin-bottom: 16px;
  animation: successPop 0.5s cubic-bezier(0.25, 0.8, 0.25, 1.2);
}
@keyframes successPop {
  0% { transform: scale(0); }
  60% { transform: scale(1.15); }
  100% { transform: scale(1); }
}
.success-title { font-size: 20px; font-weight: 700; color: #1a1a1a; margin-bottom: 8px; }
.success-amount { font-size: 24px; font-weight: 800; color: var(--sp-primary); margin-bottom: 24px; }
.success-btn {
  display: block; width: 100%; height: 44px;
  background: linear-gradient(135deg, #ff6b00, #ff8a33);
  border: none; border-radius: 22px;
  font-size: 16px; font-weight: 600; color: #fff;
  cursor: pointer; margin-bottom: 14px;
}
.success-back { font-size: 14px; color: #bbb; cursor: pointer; }
</style>
