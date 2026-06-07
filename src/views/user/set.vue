<template>
  <div class="page-set">
    <van-nav-bar title="设置" fixed left-arrow @click-left="$router.back()" />
    <div class="page-content">
      <van-cell-group inset>
        <van-cell title="个人信息" is-link />
        <van-cell title="账号安全" is-link />
        <van-cell title="关于我们" is-link />
      </van-cell-group>
    </div>
  </div>
</template>

<script setup>
// 设置页
</script>

<style scoped>
.page-set {
  min-height: 100vh;
  background: var(--bg-color);
}
.page-content {
  padding-top: var(--nav-bar-height);
  padding-top: calc(var(--nav-bar-height) + 12px);
}
</style>
