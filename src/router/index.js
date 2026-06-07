import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/index'
  },
  // ==================== 首页 ====================
  {
    path: '/index',
    name: 'Index',
    component: () => import('@/views/index/index.vue'),
    meta: { title: '首页', showTabBar: true }
  },
  // ==================== 分类 ====================
  {
    path: '/category',
    name: 'Category',
    component: () => import('@/views/category/index.vue'),
    meta: { title: '分类', showTabBar: true }
  },
  // ==================== 商品 ====================
  {
    path: '/product/list',
    name: 'ProductList',
    component: () => import('@/views/product/list.vue'),
    meta: { title: '商品列表', showTabBar: false }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('@/views/product/detail.vue'),
    meta: { title: '商品详情', showTabBar: false }
  },
  // ==================== 购物车 ====================
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('@/views/cart/index.vue'),
    meta: { title: '购物车', showTabBar: true }
  },
  // ==================== 订单 ====================
  {
    path: '/order/confirm',
    name: 'OrderConfirm',
    component: () => import('@/views/order/confirm.vue'),
    meta: { title: '确认订单', showTabBar: false }
  },
  {
    path: '/order/pay',
    name: 'OrderPay',
    component: () => import('@/views/order/pay.vue'),
    meta: { title: '确认支付', showTabBar: false }
  },
  {
    path: '/order/list',
    name: 'OrderList',
    component: () => import('@/views/order/list.vue'),
    meta: { title: '我的订单', showTabBar: false }
  },
  // ==================== 用户 ====================
  {
    path: '/user',
    name: 'UserCenter',
    component: () => import('@/views/user/index.vue'),
    meta: { title: '个人中心', showTabBar: true }
  },
  {
    path: '/user/login',
    name: 'Login',
    component: () => import('@/views/user/login.vue'),
    meta: { title: '登录', showTabBar: false }
  },
  {
    path: '/user/address',
    name: 'Address',
    component: () => import('@/views/user/address.vue'),
    meta: { title: '地址管理', showTabBar: false }
  },
  {
    path: '/user/collect',
    name: 'UserCollect',
    component: () => import('@/views/user/collect.vue'),
    meta: { title: '我的收藏', showTabBar: false }
  },
  {
    path: '/user/history',
    name: 'UserHistory',
    component: () => import('@/views/user/history.vue'),
    meta: { title: '我的足迹', showTabBar: false }
  },
  // ==================== 设置 ====================
  {
    path: '/set',
    name: 'Setting',
    component: () => import('@/views/user/set.vue'),
    meta: { title: '设置', showTabBar: false }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// ========== 路由守卫 ==========
router.beforeEach((to, from, next) => {
  // 动态设置页面标题
  document.title = to.meta.title || '尚品甄选'
  next()
})

export default router