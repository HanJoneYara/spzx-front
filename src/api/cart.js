import request from './request'

// ========== 购物车接口 ==========

/** 加入购物车 */
export function addToCart(skuId, skuNum) {
  return request.get(`/order/cart/auth/addToCart/${skuId}/${skuNum}`)
}

/** 获取购物车列表 */
export function getCartList() {
  return request.get('/order/cart/auth/cartList')
}

/** 删除购物车商品 */
export function deleteCart(skuId) {
  return request.delete(`/order/cart/auth/deleteCart/${skuId}`)
}

/** 选中/取消选中单个商品（isChecked: 1-选中, 0-取消） */
export function checkCart(skuId, isChecked) {
  return request.get(`/order/cart/auth/checkCart/${skuId}/${isChecked}`)
}

/** 全选/取消全选（isChecked: 1-全选, 0-取消全选） */
export function allCheckCart(isChecked) {
  return request.get(`/order/cart/auth/allCheckCart/${isChecked}`)
}

/** 清空购物车 */
export function clearCart() {
  return request.get('/order/cart/auth/clearCart')
}