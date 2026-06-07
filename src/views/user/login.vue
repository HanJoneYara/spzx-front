<template>
  <div class="page-login">
    <!-- ========== 顶部 ========== -->
    <div class="login-header">
      <div class="header-bg" />
      <div class="header-particles" />
      <van-icon name="arrow-left" size="20" color="#fff" class="back-icon" @click="$router.back()" />

      <div class="logo-wrap">
        <svg viewBox="0 0 60 60" class="logo-svg">
          <defs>
            <linearGradient id="logoGradLogin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ff8a33"/>
              <stop offset="100%" stop-color="#ff3d00"/>
            </linearGradient>
          </defs>
          <circle cx="30" cy="30" r="28" fill="url(#logoGradLogin)"/>
          <text x="30" y="38" text-anchor="middle" fill="white" font-size="26" font-weight="bold">S</text>
        </svg>
      </div>
      <h1 class="app-name">尚品甄选</h1>
      <p class="slogan">品质生活，从这里开始</p>

      <div class="header-features">
        <div class="feat-item">
          <van-icon name="checked" size="14" color="rgba(255,255,255,0.8)" />
          <span>正品保障</span>
        </div>
        <div class="feat-item">
          <van-icon name="checked" size="14" color="rgba(255,255,255,0.8)" />
          <span>极速物流</span>
        </div>
        <div class="feat-item">
          <van-icon name="checked" size="14" color="rgba(255,255,255,0.8)" />
          <span>无忧售后</span>
        </div>
      </div>
    </div>

    <!-- ========== 表单卡片 ========== -->
    <div class="login-card fade-in-up">
      <div class="card-tabs">
        <span class="card-tab active">密码登录</span>
        <span class="card-tab" @click="onSmsLogin">短信登录</span>
      </div>

      <div class="form-item">
        <van-icon name="phone-o" size="18" color="#bbb" />
        <input v-model="username" type="tel" class="form-input" placeholder="请输入手机号" maxlength="11" />
      </div>

      <div class="form-item">
        <van-icon name="lock-o" size="18" color="#bbb" />
        <input
          v-model="password"
          :type="showPwd ? 'text' : 'password'"
          class="form-input"
          placeholder="请输入密码"
          @keyup.enter="onLogin"
        />
        <van-icon
          :name="showPwd ? 'eye-o' : 'closed-eye'"
          size="16" color="#ccc"
          class="pwd-toggle"
          @click="showPwd = !showPwd"
        />
      </div>

      <div class="form-extra">
        <span class="extra-link">忘记密码？</span>
      </div>

      <button class="btn-login tap-active" :class="{ loading: loading }" @click="onLogin" :disabled="loading">
        <van-loading v-if="loading" size="18" color="#fff" />
        <span v-else>登录</span>
      </button>

      <button class="btn-register tap-active" @click="onRegister">
        还没有账号？<span class="register-link">立即注册</span>
      </button>
    </div>

    <p class="footer-text">登录即表示同意 <span class="footer-link">《用户协议》</span> 和 <span class="footer-link">《隐私政策》</span></p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useUserStore } from '@/store/user'
import { login } from '@/api/user'

const router = useRouter()
const userStore = useUserStore()
const username = ref('')
const password = ref('')
const showPwd = ref(false)
const loading = ref(false)

async function onLogin() {
  if (!username.value.trim()) { showToast('请输入手机号'); return }
  if (!password.value) { showToast('请输入密码'); return }
  loading.value = true
  try {
    const res = await login({ username: username.value.trim(), password: password.value })
    const token = res?.token || res
    userStore.setToken(token)
    showToast({ message: '登录成功', icon: 'success', duration: 1500 })
    setTimeout(() => router.replace('/user'), 300)
  } catch { /* ignore */ } finally { loading.value = false }
}

function onSmsLogin() { showToast('短信登录功能开发中') }
function onRegister() { showToast('注册功能开发中') }
</script>

<style scoped>
.page-login { min-height: 100vh; background: #f5f6fa; }

.fade-in-up { animation: fadeInUp 0.5s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }

/* ========== 顶部 ========== */
.login-header {
  position: relative; height: 290px; overflow: hidden;
  background: linear-gradient(165deg, #ff6b00 0%, #ff4d00 55%, #dc3500 100%);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}
.header-bg {
  position: absolute; top: -40%; left: -20%; width: 140%; height: 140%;
  background: radial-gradient(ellipse at 25% 80%, rgba(255,255,255,0.12) 0%, transparent 55%),
              radial-gradient(ellipse at 75% 20%, rgba(255,255,255,0.08) 0%, transparent 45%);
}
.header-particles {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    radial-gradient(2px 2px at 20% 30%, rgba(255,255,255,0.3), transparent),
    radial-gradient(2px 2px at 60% 70%, rgba(255,255,255,0.2), transparent),
    radial-gradient(1px 1px at 80% 20%, rgba(255,255,255,0.3), transparent),
    radial-gradient(1px 1px at 40% 60%, rgba(255,255,255,0.15), transparent);
}
.back-icon { position: absolute; top: 14px; left: 14px; cursor: pointer; z-index: 2; }

.logo-wrap { z-index: 1; margin-bottom: 12px; }
.logo-svg { width: 64px; height: 64px; display: block; filter: drop-shadow(0 4px 12px rgba(0,0,0,0.2)); }
.app-name { font-size: 24px; font-weight: 800; color: #fff; z-index: 1; margin-bottom: 6px; letter-spacing: 2px; }
.slogan { font-size: 13px; color: rgba(255,255,255,0.8); z-index: 1; margin-bottom: 16px; }

.header-features { display: flex; gap: 28px; z-index: 1; }
.feat-item { display: flex; align-items: center; gap: 4px; }
.feat-item span { font-size: 12px; color: rgba(255,255,255,0.75); }

/* ========== 登录卡片 ========== */
.login-card {
  margin: -36px 20px 0; background: #fff; border-radius: 20px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.12);
  padding: 28px 24px 24px; position: relative; z-index: 1;
}
.card-tabs { display: flex; gap: 24px; margin-bottom: 28px; }
.card-tab { font-size: 17px; color: #bbb; cursor: pointer; font-weight: 500; padding-bottom: 6px; border-bottom: 2px solid transparent; transition: all 0.2s; }
.card-tab.active { color: #1a1a1a; font-weight: 700; border-bottom-color: var(--sp-primary); }

.form-item {
  display: flex; align-items: center; gap: 12px;
  padding: 0 16px; height: 50px;
  background: #f7f8fa; border-radius: 14px; margin-bottom: 14px;
  border: 1.5px solid transparent;
  transition: all 0.2s;
}
.form-item:focus-within { border-color: var(--sp-primary); background: #fff; box-shadow: 0 0 0 4px rgba(255,107,0,0.06); }
.form-input { flex: 1; border: none; outline: none; background: transparent; font-size: 15px; color: #333; }
.form-input::placeholder { color: #d0d0d0; }
.pwd-toggle { cursor: pointer; flex-shrink: 0; }

.form-extra { text-align: right; margin-bottom: 20px; }
.extra-link { font-size: 13px; color: #aaa; cursor: pointer; }

.btn-login {
  width: 100%; height: 50px; border: none; border-radius: 25px;
  font-size: 17px; font-weight: 700; color: #fff;
  background: linear-gradient(135deg, #ff6b00 0%, #ff8a33 100%);
  cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
  box-shadow: 0 6px 20px rgba(255,107,0,0.3);
  transition: all 0.2s; letter-spacing: 2px;
}
.btn-login:active { transform: scale(0.98); }
.btn-login.loading { opacity: 0.85; }

.btn-register { width: 100%; height: 46px; border: none; border-radius: 23px; font-size: 14px; color: #999; background: transparent; margin-top: 12px; cursor: pointer; }
.register-link { color: var(--sp-primary); font-weight: 500; margin-left: 2px; }

.footer-text { text-align: center; padding: 28px 0 30px; font-size: 12px; color: #ccc; line-height: 1.8; }
.footer-link { color: var(--sp-primary); }
</style>
