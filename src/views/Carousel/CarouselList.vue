<template>
  <div class="carousel-list">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>轮播图管理</span>
          <div class="header-actions">
            <el-button
              type="primary"
              :icon="Plus"
              @click="$router.push('/carousel/add')"
            >
              添加轮播图
            </el-button>
            <el-button type="default" :icon="Refresh" @click="fetchCarousels">
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <div v-loading="loading" class="carousel-container">
        <div v-if="carousels.length === 0" class="empty-state">
          <el-empty description="暂无轮播图数据">
            <el-button type="primary" @click="$router.push('/carousel/add')">
              添加第一个轮播图
            </el-button>
          </el-empty>
        </div>

        <el-row v-else :gutter="20" class="carousel-grid">
          <el-col
            v-for="carousel in carousels"
            :key="carousel.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
            class="carousel-item"
          >
            <el-card shadow="hover" class="carousel-card">
              <div class="carousel-image">
                <img
                  :src="getImageUrl(carousel.name)"
                  :alt="carousel.name"
                  @load="onImageLoad"
                  @error="onImageError"
                />
                <div class="carousel-overlay">
                  <el-button
                    type="primary"
                    :icon="View"
                    circle
                    @click="previewCarouselImage(carousel)"
                  />
                  <el-button
                    type="danger"
                    :icon="Delete"
                    circle
                    @click="deleteCarousel(carousel)"
                  />
                </div>
              </div>
              
              <div class="carousel-info">
                <div class="carousel-name" :title="carousel.name">
                  {{ carousel.name }}
                </div>
                <div class="carousel-id">ID: {{ carousel.id }}</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </el-card>

    <!-- 图片预览对话框 -->
    <el-dialog
      v-model="previewVisible"
      title="轮播图预览"
      width="80%"
      center
    >
      <div class="preview-container">
        <img
          v-if="previewImageData"
          :src="getImageUrl(previewImageData.name)"
          :alt="previewImageData.name"
          class="preview-image"
        />
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Refresh,
  View,
  Delete
} from '@element-plus/icons-vue'
import { getCarouselList, deleteCarousel as deleteCarouselApi } from '@/api/carousel'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const carousels = ref([])
const previewVisible = ref(false)
const previewImageData = ref(null)

// 获取图片URL
const getImageUrl = (imageName) => {
  return `http://localhost:9000/${imageName}`
}

// 获取轮播图列表
const fetchCarousels = async () => {
  loading.value = true
  try {
    const response = await getCarouselList()
    if (response.code === 1) {
      carousels.value = response.list || []
    } else {
      ElMessage.error('获取轮播图列表失败')
    }
  } catch (error) {
    ElMessage.error('获取轮播图列表失败')
  } finally {
    loading.value = false
  }
}

// 预览图片
const previewCarouselImage = (carousel) => {
  previewImageData.value = carousel
  previewVisible.value = true
}

// 删除轮播图
const deleteCarousel = async (carousel) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除轮播图 "${carousel.name}" 吗？此操作不可恢复！`,
      '删除轮播图',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }
    )
    
    if (!authStore.user?.id) {
      ElMessage.error('用户未登录')
      return
    }
    
    const response = await deleteCarouselApi(authStore.user.id, carousel.id)
    if (response.code === 1) {
      ElMessage.success('删除成功')
      fetchCarousels() // 重新获取列表
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 图片加载成功
const onImageLoad = (event) => {
  event.target.style.opacity = '1'
}

// 图片加载失败
const onImageError = (event) => {
  event.target.src = '/placeholder.png' // 设置默认图片
  event.target.style.opacity = '1'
}

onMounted(() => {
  fetchCarousels()
})
</script>

<style scoped>
.carousel-list {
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

.carousel-container {
  margin-top: 20px;
  min-height: 400px;
}

.empty-state {
  text-align: center;
  padding: 60px 0;
}

.carousel-grid {
  margin: 0;
}

.carousel-item {
  margin-bottom: 20px;
}

.carousel-card {
  height: 100%;
  transition: transform 0.3s ease;
}

.carousel-card:hover {
  transform: translateY(-4px);
}

.carousel-image {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
  border-radius: 6px;
  background-color: #f5f7fa;
}

.carousel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.carousel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.carousel-image:hover .carousel-overlay {
  opacity: 1;
}

.carousel-info {
  padding: 12px 0 0;
}

.carousel-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.carousel-id {
  font-size: 12px;
  color: #909399;
}

.preview-container {
  text-align: center;
  padding: 20px;
}

.preview-image {
  max-width: 100%;
  max-height: 60vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .header-actions {
    justify-content: center;
  }
  
  .carousel-image {
    height: 150px;
  }
  
  .preview-image {
    max-height: 50vh;
  }
}

@media (max-width: 576px) {
  .carousel-grid .el-col {
    padding: 0 10px;
  }
  
  .carousel-item {
    margin-bottom: 16px;
  }
  
  .carousel-overlay {
    gap: 8px;
  }
  
  .carousel-overlay .el-button {
    width: 36px;
    height: 36px;
  }
}
</style>