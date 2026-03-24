import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as apiLogin, logout as apiLogout } from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('admin_token') || '')
  const user = ref(JSON.parse(localStorage.getItem('admin_user') || 'null'))
  const isAuthenticated = ref(!!token.value)

  const login = async (credentials) => {
    try {
      const response = await apiLogin(credentials)
      if (response.code === 1) {
        token.value = response.token
        user.value = response.user
        isAuthenticated.value = true
        
        localStorage.setItem('admin_token', response.token)
        localStorage.setItem('admin_user', JSON.stringify(response.user))
        
        return { success: true, message: response.message }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: '登录失败，请检查网络连接' }
    }
  }

  const logout = async () => {
    try {
      if (user.value?.id) {
        await apiLogout(user.value.id)
      }
    } catch (error) {
      console.error('退出登录API调用失败:', error)
    } finally {
      token.value = ''
      user.value = null
      isAuthenticated.value = false
      
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
    }
  }

  const checkAuth = () => {
    const savedToken = localStorage.getItem('admin_token')
    const savedUser = localStorage.getItem('admin_user')
    
    if (savedToken && savedUser) {
      token.value = savedToken
      user.value = JSON.parse(savedUser)
      isAuthenticated.value = true
    } else {
      isAuthenticated.value = false
    }
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    logout,
    checkAuth
  }
})