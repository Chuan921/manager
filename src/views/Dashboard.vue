<template>
  <div class="dashboard">
    <div class="welcome-card">
      <el-card>
        <div class="welcome-content">
          <h1>欢迎来到电商后台管理系统</h1>
          <p>当前登录用户：{{ userInfo?.username || 'Admin' }}</p>
          <p>登录时间：{{ loginTime }}</p>
        </div>
      </el-card>
    </div>

    <div class="stats-grid">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon user-icon">
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.users }}</div>
                <div class="stat-label">用户总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon product-icon">
                <el-icon><Goods /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.products }}</div>
                <div class="stat-label">商品总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon order-icon">
                <el-icon><ShoppingCart /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.orders }}</div>
                <div class="stat-label">订单总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon carousel-icon">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ stats.carousels }}</div>
                <div class="stat-label">轮播图数</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="quick-actions">
      <el-card>
        <template #header>
          <span>快捷操作</span>
        </template>
        <div class="action-buttons">
          <el-button type="primary" @click="$router.push('/users/list')">
            <el-icon><User /></el-icon>
            用户管理
          </el-button>
          <el-button type="success" @click="$router.push('/products/add')">
            <el-icon><Plus /></el-icon>
            添加商品
          </el-button>
          <el-button type="warning" @click="$router.push('/carousel/add')">
            <el-icon><Picture /></el-icon>
            添加轮播图
          </el-button>
          <el-button type="info" @click="$router.push('/orders/list')">
            <el-icon><ShoppingCart /></el-icon>
            订单管理
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { User, Goods, ShoppingCart, Picture, Plus } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

// 用户信息
const userInfo = computed(() => authStore.getUserInfo)

// 登录时间
const loginTime = ref('')

// 模拟统计数据
const stats = ref({
  users: 1256,
  products: 89,
  orders: 234,
  carousels: 5
})

onMounted(() => {
  // 设置登录时间
  loginTime.value = new Date().toLocaleString()
  
  // 可以在这里调用API获取真实的统计数据
  // loadStats()
})

// 加载统计数据的函数（示例）
const loadStats = async () => {
  try {
    // 这里可以调用API获取真实数据
    // const response = await api.getStats()
    // stats.value = response.data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-card {
  margin-bottom: 20px;
}

.welcome-content {
  text-align: center;
  padding: 20px;
}

.welcome-content h1 {
  color: #409eff;
  margin-bottom: 10px;
}

.welcome-content p {
  color: #666;
  margin: 5px 0;
}

.stats-grid {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 10px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 24px;
  color: white;
}

.user-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.product-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.order-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.carousel-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.quick-actions {
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  flex: 1;
  min-width: 120px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-grid .el-col {
    margin-bottom: 15px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons .el-button {
    width: 100%;
  }
}
</style>