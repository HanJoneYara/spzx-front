<template>
  <div class="page-address">
    <van-nav-bar title="地址管理" fixed left-arrow @click-left="$router.back()" />

    <div class="page-content">
      <van-loading v-if="loading" class="loading-wrap" type="spinner" size="32" color="var(--sp-primary)" />

      <template v-else>
        <div v-if="addressList.length" class="address-list fade-in-up">
          <div v-for="addr in addressList" :key="addr.id" class="address-card" :class="{ selected: isSelectMode && selectedId === addr.id }" @click="onAddressClick(addr)">
            <div v-if="isSelectMode" class="radio-col">
              <div class="radio-dot" :class="{ active: selectedId === addr.id }">
                <van-icon v-if="selectedId === addr.id" name="success" size="12" color="#fff" />
              </div>
            </div>
            <div class="addr-main">
              <div class="addr-contact">
                <span class="addr-name">{{ addr.name }}</span>
                <span class="addr-phone">{{ addr.phone }}</span>
                <span v-if="addr.isDefault === 1" class="addr-default">默认</span>
              </div>
              <p class="addr-detail text-ellipsis">{{ addr.fullAddress || addr.address }}</p>
            </div>
            <van-icon name="edit" size="18" color="#ccc" @click.stop="onEditAddress(addr)" />
          </div>
        </div>

        <van-empty v-else description="暂无收货地址" />

        <div class="add-btn-wrap">
          <button class="btn-add tap-active" @click="onAddAddress">+ 新增收货地址</button>
        </div>
      </template>
    </div>

    <!-- 选择模式确认栏 -->
    <div v-if="isSelectMode && selectedId" class="confirm-bar fade-in-up">
      <button class="btn-confirm tap-active" @click="onConfirm">确定选择</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import { getUserAddressList } from '@/api/user'

const router = useRouter()
const route = useRoute()
const isSelectMode = computed(() => route.query.from === 'confirm')
const loading = ref(true)
const addressList = ref([])
const selectedId = ref(null)

onMounted(async () => {
  try { const res = await getUserAddressList(); addressList.value = res || [] } catch { /* ignore */ } finally { loading.value = false }
})

function onAddressClick(addr) { if (isSelectMode.value) selectedId.value = addr.id }

function onConfirm() {
  const addr = addressList.value.find((a) => a.id === selectedId.value)
  if (addr) {
    router.replace({ path: '/order/confirm', query: { addressId: addr.id, skuId: route.query.skuId, buyNow: route.query.buyNow } })
  }
}

function onAddAddress() { showToast('地址编辑功能开发中') }
function onEditAddress(addr) { showToast('地址编辑功能开发中') }
</script>

<style scoped>
.page-address { min-height: 100vh; background: #f5f6fa; padding-bottom: 90px; }
.page-content { padding-top: var(--nav-bar-height); }
.loading-wrap { display: flex; justify-content: center; padding-top: 150px; }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

.address-list { padding: 12px 14px; }
.address-card {
  display: flex; align-items: center; gap: 12px;
  padding: 16px 14px; margin-bottom: 10px;
  background: #fff; border-radius: 12px;
  box-shadow: var(--shadow-xs); cursor: pointer;
  border: 2px solid transparent;
  transition: all var(--transition-fast);
}
.address-card.selected { border-color: var(--sp-primary); box-shadow: 0 0 0 4px rgba(255,107,0,0.06); }
.radio-col { flex-shrink: 0; }
.radio-dot { width: 22px; height: 22px; border-radius: 50%; border: 2px solid #ddd; display: flex; align-items: center; justify-content: center; transition: all var(--transition-fast); }
.radio-dot.active { background: var(--sp-primary); border-color: var(--sp-primary); }

.addr-main { flex: 1; min-width: 0; }
.addr-contact { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
.addr-name { font-size: 15px; font-weight: 700; color: #1a1a1a; }
.addr-phone { font-size: 13px; color: #888; }
.addr-default { padding: 1px 6px; font-size: 10px; color: var(--sp-primary); background: var(--color-primary-bg); border-radius: 3px; border: 1px solid rgba(255,107,0,0.15); }
.addr-detail { font-size: 13px; color: #888; line-height: 1.5; }

.add-btn-wrap { padding: 20px 14px; }
.btn-add { width: 100%; height: 46px; border: 1.5px dashed #ddd; border-radius: 12px; background: #fff; font-size: 15px; color: #999; cursor: pointer; transition: all var(--transition-fast); }
.btn-add:active { border-color: var(--sp-primary); color: var(--sp-primary); }

.confirm-bar { position: fixed; left: 0; right: 0; bottom: 0; padding: 10px 14px; background: rgba(255,255,255,0.95); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); box-shadow: 0 -2px 12px rgba(0,0,0,0.06); z-index: 10; padding-bottom: constant(safe-area-inset-bottom); padding-bottom: env(safe-area-inset-bottom); }
.btn-confirm { width: 100%; height: 44px; border: none; border-radius: 22px; font-size: 16px; font-weight: 700; color: #fff; background: var(--color-primary-gradient); cursor: pointer; box-shadow: 0 4px 12px rgba(255,107,0,0.25); }
.btn-confirm:active { transform: scale(0.98); }
</style>
