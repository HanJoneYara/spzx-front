<template>
  <div class="page-user">
    <!-- ========== 顶部用户信息区 ========== -->
    <div class="user-header">
      <div class="header-particles" />
      <van-icon name="setting-o" size="20" color="#fff" class="setting-icon" @click="goSetting" />

      <template v-if="isLogin">
        <div class="avatar-wrap">
          <img :src="userInfo.avatar || '/static/temp/default-avatar.png'" class="avatar" />
        </div>
        <div class="user-name">{{ userInfo.nickName || '用户' }}</div>
        <div class="user-level">
          <van-icon name="vip-card-o" size="12" /> 普通会员
        </div>
      </template>
      <template v-else>
        <div class="avatar-wrap" @click="goLogin">
          <div class="avatar-placeholder">
            <van-icon name="user-o" size="28" color="#fff" />
          </div>
        </div>
        <div class="user-name clickable" @click="goLogin">点击登录</div>
        <div class="user-level">登录享受更多权益</div>
      </template>

      <!-- 统计栏 -->
      <div class="stats-bar">
        <div class="stat-item tap-active" @click="goCollect">
          <span class="stat-num">{{ collectCount }}</span>
          <span class="stat-label">收藏</span>
        </div>
        <div class="stat-divider" />
        <div class="stat-item tap-active" @click="goHistory">
          <span class="stat-num">{{ historyCount }}</span>
          <span class="stat-label">足迹</span>
        </div>
        <div class="stat-divider" />
        <div class="stat-item">
          <span class="stat-num">0</span>
          <span class="stat-label">优惠券</span>
        </div>
      </div>
    </div>

    <!-- ========== 订单入口卡片 ========== -->
    <div class="order-card fade-in-up">
      <div class="order-header">
        <span class="order-title">我的订单</span>
        <span class="order-all" @click="goOrderList">
          查看全部 <van-icon name="arrow" size="12" />
        </span>
      </div>
      <div class="order-icons">
        <div v-for="item in orderEntries" :key="item.label" class="order-icon-item tap-active" @click="goOrderList">
          <div class="order-icon-bg">
            <van-icon :name="item.icon" size="22" :color="item.color" />
          </div>
          <span class="order-icon-label">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <!-- ========== 功能菜单 ========== -->
    <div class="menu-card fade-in-up">
      <div class="menu-item tap-active" @click="goAddress">
        <div class="menu-icon-wrap" style="background: linear-gradient(135deg, #ff9a44, #fc6076);">
          <van-icon name="location-o" size="18" color="#fff" />
        </div>
        <span class="menu-label">收货地址</span>
        <van-icon name="arrow" size="14" color="#ddd" />
      </div>
      <div class="menu-item tap-active" @click="goService">
        <div class="menu-icon-wrap" style="background: linear-gradient(135deg, #4facfe, #00f2fe);">
          <van-icon name="service-o" size="18" color="#fff" />
        </div>
        <span class="menu-label">客服中心</span>
        <van-icon name="arrow" size="14" color="#ddd" />
      </div>
      <div class="menu-item tap-active" @click="goNotify">
        <div class="menu-icon-wrap" style="background: linear-gradient(135deg, #a18cd1, #fbc2eb);">
          <van-icon name="chat-o" size="18" color="#fff" />
        </div>
        <span class="menu-label">消息通知</span>
        <van-icon name="arrow" size="14" color="#ddd" />
      </div>
    </div>

    <!-- ========== 退出登录 ========== -->
    <div v-if="isLogin" class="logout-btn tap-active fade-in-up" @click="onLogout">
      <van-icon name="revoke" size="16" />
      <span>退出登录</span>
    </div>

    <!-- 底部提示 -->
    <div class="footer-tip">
      <span>尚品甄选 v1.0</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { useUserStore } from '@/store/user'
import { getCurrentUserInfo, getCollectCount, getHistoryCount } from '@/api/user'

const router = useRouter()
const userStore = useUserStore()
const isLogin = computed(() => !!userStore.token)
const userInfo = ref({ nickName: '', avatar: '' })
const collectCount = ref(0)
const historyCount = ref(0)

const orderEntries = [
  { icon: 'clock-o', label: '待付款', color: '#ff976a' },
  { icon: 'logistics', label: '待发货', color: '#1989fa' },
  { icon: 'cart-o', label: '待收货', color: '#ff6b00' },
  { icon: 'completed-o', label: '已完成', color: '#07c160' }
]

onMounted(() => { if (isLogin.value) { fetchUserInfo(); fetchCounts() } })

async function fetchUserInfo() {
  try {
    const res = await getCurrentUserInfo()
    userInfo.value = res || {}
    userStore.setUserInfo(res)
  } catch { /* ignore */ }
}

async function fetchCounts() {
  try {
    const [collectRes, historyRes] = await Promise.all([
      getCollectCount().catch(() => 0),
      getHistoryCount().catch(() => 0)
    ])
    collectCount.value = collectRes || 0
    historyCount.value = historyRes || 0
  } catch { /* ignore */ }
}

function goLogin() { router.push('/user/login') }
function goSetting() { router.push('/set') }
function goOrderList() { router.push('/order/list') }
function goAddress() { router.push('/user/address') }
function goCollect() { router.push('/user/collect') }
function goHistory() { router.push('/user/history') }
function goService() { showToast('客服功能开发中') }
function goNotify() { showToast('消息功能开发中') }

async function onLogout() {
  try {
    await showConfirmDialog({ title: '提示', message: '确定要退出登录吗？', confirmButtonColor: 'var(--sp-primary)' })
    userStore.logout()
    userInfo.value = { nickName: '', avatar: '' }
    showToast('已退出')
  } catch { /* 取消 */ }
}
</script>

<style scoped>
.page-user { min-height: 100vh; background: #f5f6fa; padding-bottom: var(--tab-bar-height); }

.fade-in-up { animation: fadeInUp 0.45s ease both; }
.fade-in-up:nth-child(3) { animation-delay: 0.08s; }
.fade-in-up:nth-child(4) { animation-delay: 0.12s; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }

/* ========== 顶部信息区 ========== */
.user-header {
  position: relative; overflow: hidden;
  padding: 36px 20px 24px;
  background: linear-gradient(160deg, #ff6b00 0%, #ff531a 50%, #e5470a 100%);
  display: flex; flex-direction: column; align-items: center;
}
.header-particles {
  position: absolute; top: 0; left: 0; right: 0; bottom: 0;
  background: radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(255,255,255,0.08) 0%, transparent 40%);
  pointer-events: none;
}
.setting-icon { position: absolute; top: 14px; right: 16px; cursor: pointer; opacity: 0.85; }

.avatar-wrap { width: 68px; height: 68px; border-radius: 50%; border: 3px solid rgba(255,255,255,0.5); overflow: hidden; margin-bottom: 12px; cursor: pointer; box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
.avatar { width: 100%; height: 100%; object-fit: cover; }
.avatar-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.15); }

.user-name { font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 6px; }
.user-name.clickable { cursor: pointer; }
.user-level { font-size: 12px; color: rgba(255,255,255,0.8); padding: 2px 12px; background: rgba(255,255,255,0.15); border-radius: 12px; display: flex; align-items: center; gap: 4px; }

.stats-bar { display: flex; width: 100%; margin-top: 22px; justify-content: center; align-items: center; background: rgba(255,255,255,0.1); border-radius: 10px; padding: 12px 0; backdrop-filter: blur(4px); }
.stat-item { display: flex; flex-direction: column; align-items: center; flex: 1; }
.stat-num { font-size: 18px; font-weight: 800; color: #fff; }
.stat-label { font-size: 11px; color: rgba(255,255,255,0.7); margin-top: 3px; }
.stat-divider { width: 1px; height: 28px; background: rgba(255,255,255,0.2); }

/* ========== 订单入口卡片 ========== */
.order-card { margin: -10px 14px 12px; background: #fff; border-radius: 14px; box-shadow: var(--shadow-md); padding: 18px 16px; position: relative; z-index: 1; }
.order-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.order-title { font-size: 16px; font-weight: 700; color: #1a1a1a; }
.order-all { font-size: 13px; color: #bbb; display: flex; align-items: center; gap: 2px; cursor: pointer; }

.order-icons { display: flex; justify-content: space-around; }
.order-icon-item { display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: pointer; }
.order-icon-bg { width: 44px; height: 44px; border-radius: 50%; background: #f8f8f8; display: flex; align-items: center; justify-content: center; transition: transform var(--transition-fast); }
.order-icon-item:active .order-icon-bg { transform: scale(1.1); }
.order-icon-label { font-size: 12px; color: #666; font-weight: 500; }

/* ========== 功能菜单 ========== */
.menu-card { margin: 0 14px 12px; background: #fff; border-radius: 14px; box-shadow: var(--shadow-xs); overflow: hidden; }
.menu-item { display: flex; align-items: center; padding: 15px 16px; cursor: pointer; border-bottom: 1px solid #fafafa; }
.menu-item:last-child { border-bottom: none; }
.menu-icon-wrap { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-right: 14px; flex-shrink: 0; }
.menu-label { flex: 1; font-size: 14px; color: #333; font-weight: 500; }

/* ========== 退出登录 ========== */
.logout-btn { margin: 20px 14px; height: 46px; display: flex; align-items: center; justify-content: center; gap: 6px; background: #fff; border-radius: 23px; font-size: 15px; color: #ee0a24; box-shadow: var(--shadow-sm); cursor: pointer; }

.footer-tip { text-align: center; padding: 20px 0 10px; }
.footer-tip span { font-size: 12px; color: #ccc; }
</style>
