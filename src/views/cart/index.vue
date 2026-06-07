<template>
  <div class="page-cart">
    <!-- ========== 顶部导航栏 ========== -->
    <van-nav-bar title="购物车" fixed placeholder>
      <template #right>
        <span class="nav-clear" @click="onClearCart">
          <van-icon name="delete-o" size="18" />
        </span>
      </template>
    </van-nav-bar>

    <!-- ========== 未登录 ========== -->
    <div v-if="!isLogin" class="not-login fade-in-up">
      <div class="empty-icon-wrap">
        <van-icon name="cart-o" size="56" color="#ddd" />
      </div>
      <p class="not-login-text">登录后查看购物车</p>
      <button class="btn-primary" @click="goLogin">立即登录</button>
    </div>

    <!-- ========== 已登录：空购物车 ========== -->
    <div v-else-if="cartList.length === 0 && !loading" class="empty-cart fade-in-up">
      <van-empty image="https://img.yzcdn.cn/vant/custom-empty-image.png" description="购物车空空如也">
        <button class="btn-primary" @click="goShop">去逛逛</button>
      </van-empty>
    </div>

    <!-- ========== 商品列表 ========== -->
    <template v-else>
      <div class="check-all-bar">
        <van-checkbox
          v-model="allChecked"
          icon-size="18"
          checked-color="var(--sp-primary)"
          @change="onAllCheck"
        >
          <span class="check-all-text">共{{ cartList.length }}件</span>
        </van-checkbox>
      </div>

      <div class="cart-list">
        <van-swipe-cell
          v-for="item in cartList"
          :key="item.skuId"
          :right-width="72"
        >
          <div class="cart-item">
            <van-checkbox
              :model-value="item.isChecked === 1"
              icon-size="18"
              checked-color="var(--sp-primary)"
              shape="round"
              @change="onItemCheck(item)"
            />
            <div class="item-img-wrap" @click.stop="goDetail(item.skuId)">
              <img :src="item.imgUrl" class="item-img" />
            </div>
            <div class="item-info">
              <p class="item-name text-ellipsis-2" @click="goDetail(item.skuId)">{{ item.skuName }}</p>
              <div class="item-bottom">
                <span class="item-price">¥{{ item.cartPrice }}</span>
                <van-stepper
                  :model-value="item.skuNum"
                  :min="1"
                  :max="999"
                  integer
                  theme="round"
                  button-size="24"
                  @click.stop
                  @change="(val) => onQtyChange(item, val)"
                />
              </div>
            </div>
          </div>
          <template #right>
            <div class="swipe-delete" @click="onDeleteItem(item.skuId)">
              <van-icon name="delete-o" size="20" />
              <span>删除</span>
            </div>
          </template>
        </van-swipe-cell>
      </div>

      <!-- ========== 底部结算栏 ========== -->
      <van-submit-bar
        :price="totalPrice"
        button-text="去结算"
        button-color="linear-gradient(135deg, #ff6b00, #ff8a33)"
        :safe-area-inset-bottom="false"
        class="settle-bar"
        @submit="onSubmit"
      >
        <template #default>
          <van-checkbox
            v-model="allChecked"
            icon-size="18"
            checked-color="var(--sp-primary)"
            @change="onAllCheck"
          >
            <span class="check-all-label">全选</span>
          </van-checkbox>
        </template>
      </van-submit-bar>

      <!-- ========== 猜你喜欢 ========== -->
      <div v-if="cartList.length" class="recommend-bar">
        <h4 class="rec-title">猜你喜欢</h4>
        <div class="rec-scroll">
          <div v-for="i in 6" :key="i" class="rec-card tap-active" @click="goShop">
            <div class="rec-img-wrap">
              <img :src="`https://picsum.photos/seed/cartrec${i}/200/200`" class="rec-img" />
            </div>
            <span class="rec-price">¥{{ (29 + i * 15).toFixed(0) }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { useUserStore } from '@/store/user'
import { getCartList, deleteCart, checkCart, allCheckCart, clearCart, addToCart } from '@/api/cart'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const cartList = ref([])
const isLogin = computed(() => !!userStore.token)

const allChecked = computed({
  get: () => cartList.value.length > 0 && cartList.value.every((item) => item.isChecked === 1),
  set: () => {}
})

const totalPrice = computed(() => {
  return cartList.value
    .filter((item) => item.isChecked === 1)
    .reduce((sum, item) => sum + (item.cartPrice || 0) * (item.skuNum || 1), 0) * 100
})

onMounted(() => {
  if (isLogin.value) fetchCartList()
})

async function fetchCartList() {
  loading.value = true
  try {
    const res = await getCartList()
    cartList.value = res || []
  } catch { /* ignore */ } finally { loading.value = false }
}

async function onItemCheck(item) {
  const newChecked = item.isChecked === 1 ? 0 : 1
  try { await checkCart(item.skuId, newChecked); await fetchCartList() } catch { /* ignore */ }
}

async function onAllCheck(checked) {
  try { await allCheckCart(checked ? 1 : 0); await fetchCartList() } catch { /* ignore */ }
}

async function onDeleteItem(skuId) {
  try { await deleteCart(skuId); await fetchCartList(); showToast('已删除') } catch { /* ignore */ }
}

async function onQtyChange(item, newQty) {
  const delta = newQty - (item.skuNum || 1)
  if (delta === 0) return
  try { await addToCart(item.skuId, delta); await fetchCartList() } catch { /* ignore */ }
}

async function onClearCart() {
  if (cartList.value.length === 0) return
  try {
    await showConfirmDialog({ title: '提示', message: '确定要清空购物车吗？', confirmButtonColor: 'var(--sp-primary)' })
    await clearCart()
    cartList.value = []
    showToast('已清空')
  } catch { /* 取消 */ }
}

function onSubmit() {
  const checkedItems = cartList.value.filter((item) => item.isChecked === 1)
  if (checkedItems.length === 0) { showToast('请选择商品'); return }
  router.push('/order/confirm')
}

function goLogin() { router.push('/user/login') }
function goShop() { router.push('/index') }
function goDetail(skuId) { router.push(`/product/${skuId}`) }
</script>

<style scoped>
.page-cart { min-height: 100vh; background: #f5f6fa; padding-bottom: 70px; }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

.nav-clear { color: #999; cursor: pointer; display: flex; align-items: center; }

/* 未登录 / 空购物车 */
.not-login, .empty-cart { display: flex; flex-direction: column; align-items: center; padding-top: 100px; }
.empty-icon-wrap { width: 90px; height: 90px; border-radius: 50%; background: #f5f5f5; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; }
.not-login-text { margin: 0 0 24px; font-size: 15px; color: #999; }
.btn-primary { padding: 10px 40px; border: none; border-radius: 22px; font-size: 15px; font-weight: 600; color: #fff; background: var(--color-primary-gradient); cursor: pointer; box-shadow: 0 4px 12px rgba(255, 107, 0, 0.25); }
.btn-primary:active { transform: scale(0.96); }

/* 全选栏 */
.check-all-bar { padding: 12px 14px; background: #fff; border-bottom: 1px solid #f5f5f5; }
.check-all-text { font-size: 13px; color: #666; margin-left: 2px; }

/* 商品列表 */
.cart-list { background: #fff; margin-bottom: 12px; }
.cart-item { display: flex; align-items: center; gap: 10px; padding: 14px; border-bottom: 1px solid #f8f8f8; }
.item-img-wrap { width: 90px; height: 90px; border-radius: 10px; overflow: hidden; background: #f8f8f8; flex-shrink: 0; cursor: pointer; }
.item-img { width: 100%; height: 100%; object-fit: contain; }
.item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; height: 90px; cursor: pointer; }
.item-name { font-size: 14px; color: #333; line-height: 1.5; }
.item-bottom { display: flex; align-items: center; justify-content: space-between; }
.item-price { font-size: 17px; font-weight: 700; color: var(--sp-primary); }

/* 左滑删除 */
.swipe-delete { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 72px; height: 100%; background: #ee0a24; color: #fff; font-size: 11px; cursor: pointer; }

/* 结算栏 */
.settle-bar { bottom: calc(var(--tab-bar-height) + constant(safe-area-inset-bottom)); bottom: calc(var(--tab-bar-height) + env(safe-area-inset-bottom)); z-index: 9; }
.settle-bar :deep(.van-submit-bar__price) { color: var(--sp-primary); }
.settle-bar :deep(.van-submit-bar__button) { font-size: 15px; font-weight: 700; border-radius: 22px; height: 42px; box-shadow: 0 4px 12px rgba(255, 107, 0, 0.3); }
.check-all-label { font-size: 14px; color: #666; }

/* 猜你喜欢 */
.recommend-bar { margin: 14px 0 80px; padding: 16px 14px; background: #fff; }
.rec-title { font-size: 16px; font-weight: 700; color: #1a1a1a; margin-bottom: 12px; }
.rec-scroll { display: flex; gap: 10px; overflow-x: auto; }
.rec-card { flex-shrink: 0; width: 108px; cursor: pointer; }
.rec-img-wrap { width: 108px; height: 108px; border-radius: 10px; overflow: hidden; background: #f8f8f8; margin-bottom: 6px; }
.rec-img { width: 100%; height: 100%; object-fit: cover; }
.rec-price { font-size: 14px; font-weight: 700; color: var(--sp-primary); }
</style>
