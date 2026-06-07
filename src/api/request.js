import axios from 'axios'
import { showToast } from 'vant'

/**
 * 创建 axios 实例的工厂函数
 * - baseURL 从 localStorage.apiBaseUrl 读取，默认 '/api'
 * - 每次调用都会返回全新实例（供 reloadRequest 使用）
 */
function createHttp() {
  const request = axios.create({
    baseURL: localStorage.getItem('apiBaseUrl') || '/api',
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' }
  })

  // ========== 请求拦截器 ==========
  request.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers.token = token
      }
      return config
    },
    (error) => Promise.reject(error)
  )

  // ========== 响应拦截器 ==========
  request.interceptors.response.use(
    (response) => {
      const { code, message, data } = response.data
      if (code !== 200) {
        showToast(message || '请求失败')
        return Promise.reject(new Error(message || '请求失败'))
      }
      return data
    },
    (error) => {
      showToast('网络异常')
      return Promise.reject(error)
    }
  )

  return request
}

// ---- 默认实例 ----
let request = createHttp()

/**
 * 切换 baseURL 后重建 axios 实例
 * 用法：修改 localStorage.apiBaseURL 后调用 reloadRequest()
 */
export function reloadRequest() {
  request = createHttp()
}

export default request