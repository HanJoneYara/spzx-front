import request from './request'

// ========== 订单接口 ==========

/** 获取结算交易信息 */
export function getTrade() {
  return request.get('/order/orderInfo/auth/trade')
}

/** 立即购买（获取单商品交易信息） */
export function buyNow(skuId) {
  return request.get(`/order/orderInfo/auth/buy/${skuId}`)
}

/** 提交订单 */
export function submitOrder(data) {
  return request.post('/order/orderInfo/auth/submitOrder', data)
}

/** 订单分页列表（支持 orderStatus 筛选） */
export function getOrderList(page, limit, orderStatus) {
  return request.get(`/order/orderInfo/auth/${page}/${limit}`, {
    params: orderStatus !== undefined && orderStatus !== '' ? { orderStatus } : {}
  })
}

/** 支付宝虚拟支付 */
export function alipayDirectPay(orderNo) {
  return request.get(`/order/alipay/directPay/${orderNo}`)
}

/** 获取订单详情 */
export function getOrderDetail(orderId) {
  return request.get(`/order/orderInfo/auth/${orderId}`)
}