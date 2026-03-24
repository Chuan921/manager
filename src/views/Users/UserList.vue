<!-- 将之前提供的用户列表组件代码复制到这个文件 -->
<template>
  <div class="user-list">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <div class="header-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索用户名或昵称"
              :suffix-icon="Search"
              clearable
              style="width: 250px"
              @input="handleSearch"
              @clear="handleSearch"
            />
            <el-button type="primary" :icon="Refresh" @click="refreshData">
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <div class="table-container">
        <el-table
          v-loading="loading"
          :data="paginatedUsers"
          style="width: 100%"
          stripe
          border
          empty-text="暂无用户数据"
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          
          <el-table-column prop="id" label="用户ID" width="80" align="center" />
          
          <el-table-column prop="username" label="用户名" min-width="120" />
          
          <el-table-column prop="nickname" label="昵称" min-width="120" />
          
          <el-table-column prop="age" label="年龄" width="80" align="center">
            <template #default="{ row }">
              {{ row.age || '-' }}
            </template>
          </el-table-column>
          
          <el-table-column prop="gender" label="性别" width="80" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.gender" :type="row.gender === '男' ? 'primary' : 'danger'" size="small">
                {{ row.gender }}
              </el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="disabled" label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.disabled ? 'danger' : 'success'" size="small">
                {{ row.disabled ? '已禁用' : '正常' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="createTime" label="注册时间" width="180" align="center">
            <template #default="{ row }">
              {{ formatDate(row.createTime) }}
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="250" align="center" fixed="right">
            <template #default="{ row }">
              <el-button
                type="warning"
                size="small"
                :icon="Lock"
                @click="resetPassword(row)"
              >
                重置密码
              </el-button>
              
              <el-button
                :type="row.disabled ? 'success' : 'warning'"
                size="small"
                :icon="row.disabled ? 'Check' : 'Close'"
                @click="toggleUserStatus(row)"
              >
                {{ row.disabled ? '启用' : '禁用' }}
              </el-button>
              
              <el-button
                type="danger"
                size="small"
                :icon="Delete"
                @click="deleteUser(row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredUsers.length"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  Refresh,
  Lock,
  Delete,
  Check,
  Close
} from '@element-plus/icons-vue'
import {
  getUserList,
  searchUsers,
  resetUserPassword,
  toggleUserStatus as toggleUserStatusApi,
  deleteUser as deleteUserApi
} from '@/api/user'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const loading = ref(false)
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const users = ref([])

// 过滤后的用户列表
const filteredUsers = computed(() => {
  if (!searchKeyword.value.trim()) {
    return users.value
  }
  
  const keyword = searchKeyword.value.toLowerCase()
  return users.value.filter(user => 
    user.username.toLowerCase().includes(keyword) ||
    user.nickname.toLowerCase().includes(keyword)
  )
})

// 分页后的用户列表
const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredUsers.value.slice(start, end)
})

// 格式化日期
const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  return new Date(timestamp).toLocaleString('zh-CN')
}

// 获取用户列表
const fetchUsers = async () => {
  if (!authStore.user?.id) return
  
  loading.value = true
  try {
    const response = await getUserList(authStore.user.id)
    if (response.code === 1) {
      users.value = response.list || []
    } else {
      ElMessage.error('获取用户列表失败')
    }
  } catch (error) {
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索用户
const handleSearch = async () => {
  if (!authStore.user?.id) return
  
  loading.value = true
  try {
    const response = await searchUsers(authStore.user.id, searchKeyword.value)
    if (response.code === 1) {
      users.value = response.list || []
      currentPage.value = 1 // 重置到第一页
    } else {
      ElMessage.error('搜索用户失败')
    }
  } catch (error) {
    ElMessage.error('搜索用户失败')
  } finally {
    loading.value = false
  }
}

// 刷新数据
const refreshData = () => {
  searchKeyword.value = ''
  currentPage.value = 1
  fetchUsers()
}

// 重置密码
const resetPassword = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户 "${user.username}" 的密码吗？重置后密码将变为默认密码。`,
      '重置密码',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await resetUserPassword(authStore.user.id, user.id)
    if (response.code === 1) {
      ElMessage.success('密码重置成功')
    } else {
      ElMessage.error(response.message || '密码重置失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('密码重置失败')
    }
  }
}

// 切换用户状态
const toggleUserStatus = async (user) => {
  const action = user.disabled ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}用户 "${user.username}" 吗？`,
      `${action}用户`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await toggleUserStatusApi(authStore.user.id, user.id)
    if (response.code === 1) {
      ElMessage.success(`${action}成功`)
      user.disabled = !user.disabled // 更新本地状态
    } else {
      ElMessage.error(response.message || `${action}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

// 删除用户
const deleteUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.username}" 吗？此操作不可恢复！`,
      '删除用户',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }
    )
    
    const response = await deleteUserApi(authStore.user.id, user.id)
    if (response.code === 1) {
      ElMessage.success('删除成功')
      fetchUsers() // 重新获取用户列表
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 处理页面大小变化
const handleSizeChange = (newSize) => {
  pageSize.value = newSize
  currentPage.value = 1
}

// 处理当前页变化
const handleCurrentChange = (newPage) => {
  currentPage.value = newPage
}

onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.user-list {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.table-container {
  margin: 20px 0;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .header-actions .el-input {
    width: 100% !important;
  }
  
  .el-table {
    font-size: 12px;
  }
  
  .el-button--small {
    padding: 4px 8px;
    font-size: 11px;
  }
}
</style>