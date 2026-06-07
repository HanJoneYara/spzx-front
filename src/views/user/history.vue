<template>
  <div class="page-history">
    <van-nav-bar title="我的足迹" fixed left-arrow @click-left="$router.back()">
      <template #right>
        <span class="nav-clear" @click="onClear" v-if="historyList.length">清空</span>
      </template>
    </van-nav-bar>

    <div class="page-content">
      <van-loading v-if="loading" class="loading-wrap" type="spinner" size="32" color="var(--sp-primary)" />

      <template v-else>
        <!-- 按日期分组 -->
        <div v-if="historyList.length">
          <div v-for="group in groupedHistory" :key="group.date" class="history-group fade-in-up">
            <div class="group-header">
              <span class="group-date">{{ group.date }}</span>
            </div>
            <div class="history-list">
              <div
                v-for="item in group.items"
                :key="item.id"
                class="history-item"
                @click="goDetail(item.skuId)"
              >
                <div class="item-img-wrap">
                  <img :src="item.thumbImg" class="item-img" @error="onImgError" />
                </div>
                <div class="item-info">
                  <p class="item-name text-ellipsis-2">{{ item.skuName }}</p>
                  <div class="item-bottom">
                    <span class="item-price">¥{{ item.salePrice }}</span>
                    <span class="item-time">{{ formatTime(item.browseTime) }}</span>
                  </div>
                </div>
                <van-icon name="delete-o" size="18" color="#ddd" class="item-delete" @click.stop="onDelete(item)" />
              </div>
            </div>
          </div>
        </div>

        <van-empty v-else description="暂无浏览记录">
          <van-button round type="primary" @click="$router.push('/index')">去逛逛</van-button>
        </van-empty>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { getHistoryList, deleteHistory, clearHistory } from '@/api/user'

const router = useRouter()
const loading = ref(true)
const historyList = ref([])

// 按日期分组：今天/昨天/更早
const groupedHistory = computed(() => {
  const groups = {}
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  historyList.value.forEach(item => {
    const d = item.browseTime ? new Date(item.browseTime) : new Date()
    d.setHours(0, 0, 0, 0)
    let label
    if (d.getTime() === today.getTime()) label = '今天'
    else if (d.getTime() === yesterday.getTime()) label = '昨天'
    else label = formatDate(d)

    if (!groups[label]) groups[label] = []
    groups[label].push(item)
  })

  return Object.keys(groups).map(date => ({ date, items: groups[date] }))
})

onMounted(async () => {
  try {
    const res = await getHistoryList()
    historyList.value = res || []
  } catch { /* ignore */ } finally { loading.value = false }
})

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function formatTime(d) {
  if (!d) return ''
  const dt = new Date(d)
  return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
}

async function onDelete(item) {
  try {
    await deleteHistory(item.id)
    historyList.value = historyList.value.filter(h => h.id !== item.id)
    showToast('已删除')
  } catch { /* ignore */ }
}

async function onClear() {
  try {
    await showConfirmDialog({ title: '提示', message: '确定清空所有浏览记录？', confirmButtonColor: 'var(--sp-primary)' })
    await clearHistory()
    historyList.value = []
    showToast('已清空')
  } catch { /* ignore */ }
}

function goDetail(skuId) { router.push(`/product/${skuId}`) }
function onImgError(e) {
  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="%23f8f8f8" width="200" height="200"/><text x="100" y="105" text-anchor="middle" fill="%23ccc" font-size="14">暂无图片</text></svg>'
}
</script>

<style scoped>
.page-history { min-height: 100vh; background: #f5f6fa; }
.page-content { padding-top: var(--nav-bar-height); padding-bottom: 20px; }
.loading-wrap { display: flex; justify-content: center; padding-top: 150px; }
.nav-clear { font-size: 14px; color: #999; cursor: pointer; }

.fade-in-up { animation: fadeInUp 0.4s ease both; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }

.history-group { margin: 12px 14px 0; }
.group-header { padding: 8px 0; }
.group-date { font-size: 14px; font-weight: 700; color: #333; }

.history-list { background: #fff; border-radius: 12px; overflow: hidden; box-shadow: var(--shadow-xs); }

.history-item {
  display: flex; align-items: center; gap: 10px; padding: 12px 14px;
  border-bottom: 1px solid #f8f8f8; cursor: pointer;
}
.history-item:last-child { border-bottom: none; }
.item-img-wrap { width: 90px; height: 90px; border-radius: 10px; overflow: hidden; background: #f8f8f8; flex-shrink: 0; }
.item-img { width: 100%; height: 100%; object-fit: contain; }
.item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; height: 90px; }
.item-name { font-size: 14px; color: #333; line-height: 1.5; }
.item-bottom { display: flex; align-items: center; justify-content: space-between; }
.item-price { font-size: 16px; font-weight: 700; color: var(--sp-primary); }
.item-time { font-size: 12px; color: #bbb; }
.item-delete { flex-shrink: 0; cursor: pointer; padding: 4px; }
.item-delete:active { color: #ee0a24 !important; }
</style>
