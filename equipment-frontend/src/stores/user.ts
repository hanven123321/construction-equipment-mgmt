import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'

// API基础URL
const API_BASE_URL = 'http://localhost:3000/api'

export interface User {
  id: number
  username: string
  role: string
  name?: string
  email?: string
  phone?: string
}

export interface LoginResponse {
  success: boolean
  message: string
  data: {
    token: string
    user: User
  }
}

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<User | null>(null)

  // Getter
  const isLoggedIn = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role)

  // Actions
  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
  }

  const setUser = (userData: User) => {
    user.value = userData
  }

  const login = async (username: string, password: string): Promise<void> => {
    try {
      const response = await axios.post<LoginResponse>(
        `${API_BASE_URL}/auth/login`,
        { username, password }
      )

      if (response.data.success) {
        const { token: userToken, user: userData } = response.data.data
        setToken(userToken)
        setUser(userData)
      } else {
        throw new Error(response.data.message)
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message)
      } else {
        throw new Error('登录失败，请检查网络连接')
      }
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['Authorization']
  }

  // 初始化时设置axios授权头
  if (token.value) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
  }

  return {
    token,
    user,
    isLoggedIn,
    userRole,
    login,
    logout
  }
})
