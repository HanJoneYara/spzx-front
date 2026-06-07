import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  // ---- state ----
  const cartList = ref([])

  // ---- getters ----
  const totalCount = computed(() => cartList.value.reduce((sum, item) => sum + item.count, 0))
  const totalPrice = computed(() =>
    cartList.value.reduce((sum, item) => sum + item.price * item.count, 0).toFixed(2)
  )
  const isAllChecked = computed(() => cartList.value.length > 0 && cartList.value.every((item) => item.checked))
  const checkedList = computed(() => cartList.value.filter((item) => item.checked))

  // ---- actions ----
  function setCartList(list) {
    cartList.value = list
  }

  function clearCart() {
    cartList.value = []
  }

  return { cartList, totalCount, totalPrice, isAllChecked, checkedList, setCartList, clearCart }
})