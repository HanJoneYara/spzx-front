import request from './request'

// ========== 用户接口 ==========

/** 登录 */
export function login(data) {
  return request.post('/user/userInfo/login', data)
}

/** 注册 */
export function register(data) {
  return request.post('/user/userInfo/register', data)
}

/** 获取当前用户信息 */
export function getCurrentUserInfo() {
  return request.get('/user/userInfo/auth/getCurrentUserInfo')
}

/** 获取用户地址列表 */
export function getUserAddressList() {
  return request.get('/user/userAddress/auth/findUserAddressList')
}

/** 获取单个地址 */
export function getUserAddress(id) {
  return request.get(`/user/userAddress/getUserAddress/${id}`)
}

/** 新增地址 */
export function saveAddress(data) {
  return request.post('/user/userAddress/auth/save', data)
}

/** 修改地址 */
export function updateAddress(data) {
  return request.put('/user/userAddress/auth/updateById', data)
}

/** 删除地址 */
export function deleteAddress(id) {
  return request.delete(`/user/userAddress/auth/removeById/${id}`)
}

/** 发送短信验证码 */
export function sendSmsCode(phone) {
  return request.get(`/user/sms/sendCode/${phone}`)
}

// ========== 收藏接口 ==========

/** 获取收藏列表 */
export function getCollectList() {
  return request.get('/user/userCollect/auth/findUserCollectList')
}

/** 添加收藏 */
export function addCollect(skuId) {
  return request.get(`/user/userCollect/auth/addCollect/${skuId}`)
}

/** 取消收藏 */
export function cancelCollect(skuId) {
  return request.get(`/user/userCollect/auth/cancelCollect/${skuId}`)
}

/** 是否已收藏 */
export function isCollected(skuId) {
  return request.get(`/user/userCollect/auth/isCollected/${skuId}`)
}

/** 收藏数量 */
export function getCollectCount() {
  return request.get('/user/userCollect/auth/collectCount')
}

// ========== 浏览历史接口 ==========

/** 获取浏览历史列表 */
export function getHistoryList() {
  return request.get('/user/userBrowseHistory/auth/findUserBrowseHistoryList')
}

/** 记录浏览 */
export function recordBrowse(skuId) {
  return request.get(`/user/userBrowseHistory/auth/recordBrowse/${skuId}`)
}

/** 删除浏览记录 */
export function deleteHistory(id) {
  return request.delete(`/user/userBrowseHistory/auth/deleteHistory/${id}`)
}

/** 清空浏览历史 */
export function clearHistory() {
  return request.get('/user/userBrowseHistory/auth/clearHistory')
}

/** 浏览历史数量 */
export function getHistoryCount() {
  return request.get('/user/userBrowseHistory/auth/historyCount')
}