import http from '@/utils/http'

// 获取验证码 
export const getCaptcha = () => {
  return http.get('/users/backend/code')
}

// 后台登录
export const login = (data) => {
  return http.post('/users/backend/login', data)
}

// 后台注销
export const logout = (id) => {
  return http.get('/users/backend/logout', { params: { id } })
}
