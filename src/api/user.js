import http from '@/utils/http'

// 获取用户列表
export const getUserList = (id) => {
  return http.get('/users/backend/list', { params: { id } })
}

// 搜索用户
export const searchUsers = (id, searchStr = '') => {
  return http.get('/users/backend/search', { 
    params: { id, searchStr } 
  })
}

// 重置用户密码
export const resetUserPassword = (id, uid) => {
  return http.post('/users/backend/reset', { id, uid })
}

// 用户禁用/解禁
export const toggleUserStatus = (id, uid) => {
  return http.post('/users/backend/flag', { id, uid })
}

// 删除用户
export const deleteUser = (id, uid) => {
  return http.post('/users/backend/del', { id, uid })
}