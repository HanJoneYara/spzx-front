import request from './request'

// ========== 商品接口 ==========

/** 首页数据 */
export function getProductIndex() {
  return request.get('/product/index')
}

/** 首页数据（别名） */
export const getIndexData = getProductIndex

/** 商品分页列表 */
export function getProductList(page, limit, params = {}) {
  return request.get(`/product/${page}/${limit}`, { params })
}

/** 商品详情 */
export function getProductDetail(skuId) {
  return request.get(`/product/sku/${skuId}`)
}

/** 分类树 */
export function getCategoryTree() {
  return request.get('/product/category/findCategoryTree')
}

/** 品牌列表 */
export function getBrandList() {
  return request.get('/product/brand/findAll')
}