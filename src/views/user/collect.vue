<template>
  <div class="page-collect">
    <van-nav-bar title="我的收藏" fixed left-arrow @click-left="$router.back()" />

    <div class="page-content">
      <van-loading v-if="loading" class="loading-wrap" type="spinner" size="32" color="var(--sp-primary)" />

      <template v-else>
        <div v-if="collectList.length" class="collect-grid fade-in-up">
          <div
            v-for="(item, idx) in collectList"
            :key="item.id"
            class="collect-card hover-lift"
            :style="{ animationDelay: `${idx * 0.04}s` }"
          >
            <div class="card-img-wrap" @click="goDetail(item.skuId)">
              <img :src="item.thumbImg" class="card-img" @error="onImgError" />
              <div class="card-delete" @click.stop="onCancel(item)">
                <van-icon name="cross" size="14" color="#fff" />
              </div>
            </div>
            <div class="card-info" @click="goDetail(item.skuId)">
              <p class="card-name text-ellipsis-2">{{ item.skuName }}</p>
              <div class="card-bottom">
                <span class="card-price">¥{{ item.salePrice }}</span>
              </div>
            </div>
          </div>
        </div>

        <van-empty v-else description="暂无收藏">
          <van-button round type="primary" @click="$router.push('/index')">去逛逛</van-button>
        </van-empty>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getCollectList, cancelCollect } from '@/api/user'

const router = useRouter()
const loading = ref(true)
const collectList = ref([])

onMounted(async () => {
  await fetchList()
})

async function fetchList() {
  try {
    const res = await getCollectList()
    collectList.value = res || []
  } catch { /* ignore */ } finally { loading.value = false }
}

async function onCancel(item) {
  try {
    await cancelCollect(item.skuId)
    collectList.value = collectList.value.filter(c => c.id !== item.id)
    showToast('已取消收藏')
  } catch { /* ignore */ }
}

function goDetail(skuId) {
  router.push(`/product/${skuId}`)
}

function onImgError(e) {
  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%23f8f8f8" width="200" height="200"/><text x="100" y="105" text-anchor="middle" fill="%23ccc" font-size="14">暂无图片</text></svg>'
}
</script>

<style scoped>
.page-collect { min-height: 100vh; background: #f5f6fa; }
.page-content { padding-top: var(--nav-bar-height); }
.loading-wrap { display: flex; justify-content: center; padding-top: 150px; }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }

.collect-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 12px 14px; }

.collect-card {
  background: #fff; border-radius: 12px; overflow: hidden;
  box-shadow: var(--shadow-xs); animation: fadeInUp 0.35s ease both;
}
.card-img-wrap {
  position: relative; width: 100%; aspect-ratio: 1/1;
  background: #f8f8f8; overflow: hidden; cursor: pointer;
}
.card-img { width: 100%; height: 100%; object-fit: contain; }
.card-delete {
  position: absolute; top: 6px; right: 6px;
  width: 24px; height: 24px; border-radius: 50%;
  background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all var(--transition-fast);
}
.card-delete:active { background: rgba(238,10,36,0.8); transform: scale(1.1); }
.card-info { padding: 10px; cursor: pointer; }
.card-name { font-size: 13px; color: #333; line-height: 1.4; margin-bottom: 8px; min-height: 36px; }
.card-bottom { display: flex; align-items: center; justify-content: space-between; }
.card-price { font-size: 16px; font-weight: 700; color: var(--sp-primary); }
</style>
