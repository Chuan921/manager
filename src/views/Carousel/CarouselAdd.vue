<template>
  <div class="carousel-add">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>添加轮播图</span>
          <el-button @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="add-form"
      >
        <el-form-item label="轮播图片" prop="file" required>
          <el-upload
            ref="uploadRef"
            class="upload-container"
            drag
            :auto-upload="false"
            :limit="1"
            :show-file-list="false"
            :on-change="handleFileChange"
            :on-exceed="handleExceed"
            accept="image/*"
          >
            <div v-if="!imagePreview" class="upload-area">
              <el-icon class="upload-icon"><UploadFilled /></el-icon>
              <div class="upload-text">
                <p>点击或拖拽图片到此处上传</p>
                <p class="upload-tip">支持 JPG、PNG、GIF 格式，文件大小不超过 5MB</p>
              </div>
            </div>
            
            <div v-else class="preview-area">
              <img :src="imagePreview" alt="预览图" class="preview-image" />
              <div class="preview-overlay">
                <el-button type="primary" :icon="View" circle @click.stop="showPreview" />
                <el-button type="danger" :icon="Delete" circle @click.stop="removeImage" />
              </div>
            </div>
          </el-upload>
          
          <div v-if="form.file" class="file-info">
            <div class="file-details">
              <p><strong>文件名：</strong>{{ form.file.name }}</p>
              <p><strong>文件大小：</strong>{{ formatFileSize(form.file.size) }}</p>
              <p><strong>文件类型：</strong>{{ form.file.type }}</p>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="图片描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入轮播图描述（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="uploading"
            :disabled="!form.file"
            @click="handleSubmit"
          >
            {{ uploading ? '上传中...' : '添加轮播图' }}
          </el-button>
          <el-button @click="resetForm">重置</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 图片预览对话框 -->
    <el-dialog
      v-model="previewVisible"
      title="图片预览"
      width="80%"
      center
    >
      <div class="dialog-preview-container">
        <img v-if="imagePreview" :src="imagePreview" alt="预览图" class="dialog-preview-image" />
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, genFileId } from 'element-plus'
import {
  ArrowLeft,
  UploadFilled,
  View,
  Delete
} from '@element-plus/icons-vue'
import { addCarousel } from '@/api/carousel'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref()
const uploadRef = ref()
const uploading = ref(false)
const imagePreview = ref('')
const previewVisible = ref(false)

const form = reactive({
  file: null,
  description: ''
})

const rules = {
  file: [
    { required: true, message: '请选择要上传的图片', trigger: 'change' }
  ]
}

// 处理文件选择
const handleFileChange = (file, fileList) => {
  const rawFile = file.raw
  
  // 验证文件类型
  if (!rawFile.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  
  // 验证文件大小 (5MB)
  if (rawFile.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB！')
    return false
  }
  
  form.file = rawFile
  
  // 创建预览URL
  const reader = new FileReader()
  reader.onload = (e) => {
    imagePreview.value = e.target.result
  }
  reader.readAsDataURL(rawFile)
}

// 处理文件数量超出限制
const handleExceed = (files, fileList) => {
  uploadRef.value.clearFiles()
  const file = files[0]
  file.uid = genFileId()
  uploadRef.value.handleStart(file)
  uploadRef.value.submit()
}

// 移除图片
const removeImage = () => {
  form.file = null
  imagePreview.value = ''
  uploadRef.value.clearFiles()
}

// 显示预览
const showPreview = () => {
  previewVisible.value = true
}

// 格式化文件大小
const formatFileSize = (size) => {
  if (size < 1024) {
    return size + ' B'
  } else if (size < 1024 * 1024) {
    return (size / 1024).toFixed(1) + ' KB'
  } else {
    return (size / (1024 * 1024)).toFixed(1) + ' MB'
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    const valid = await formRef.value.validate()
    if (!valid) return
    
    if (!authStore.user?.id) {
      ElMessage.error('用户未登录')
      return
    }
    
    uploading.value = true
    
    // 创建 FormData
    const formData = new FormData()
    formData.append('carousel', form.file)
    if (form.description) {
      formData.append('description', form.description)
    }
    
    const response = await addCarousel(authStore.user.id, formData)
    
    if (response.code === 1) {
      ElMessage.success('轮播图添加成功！')
      router.push('/carousel')
    } else {
      ElMessage.error(response.message || '添加失败')
    }
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('添加失败，请重试')
  } finally {
    uploading.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  form.file = null
  form.description = ''
  imagePreview.value = ''
  uploadRef.value?.clearFiles()
}
</script>

<style scoped>
.carousel-add {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.add-form {
  max-width: 600px;
  margin: 20px 0;
}

.upload-container {
  width: 100%;
}

.upload-area {
  padding: 40px 20px;
  text-align: center;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  background-color: #fafafa;
  transition: border-color 0.3s ease;
}

.upload-area:hover {
  border-color: #409eff;
}

.upload-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.upload-text p {
  margin: 0;
  color: #606266;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.preview-area {
  position: relative;
  width: 100%;
  height: 300px;
  border: 2px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-overlay {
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

.preview-area:hover .preview-overlay {
  opacity: 1;
}

.file-info {
  margin-top: 16px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.file-details p {
  margin: 4px 0;
  font-size: 14px;
  color: #606266;
}

.dialog-preview-container {
  text-align: center;
  padding: 20px;
}

.dialog-preview-image {
  max-width: 100%;
  max-height: 60vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .add-form {
    max-width: 100%;
  }
  
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .upload-area {
    padding: 30px 15px;
  }
  
  .upload-icon {
    font-size: 36px;
  }
  
  .preview-area {
    height: 250px;
  }
  
  .dialog-preview-image {
    max-height: 50vh;
  }
}

:deep(.el-upload) {
  width: 100%;
}

:deep(.el-upload-dragger) {
  width: 100%;
  height: auto;
  border: none;
  background: transparent;
}
</style>