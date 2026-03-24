<template>
  <div class="product-edit">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>编辑商品</span>
          <el-button @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
        </div>
      </template>

      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="8" animated />
      </div>

      <el-form
        v-else
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="edit-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品ID">
              <el-input :value="form.id" disabled />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="当前销量">
              <el-input :value="form.sales + ' 件'" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品名称" prop="name">
              <el-input
                v-model="form.name"
                placeholder="请输入商品名称"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="商品分类" prop="category">
              <el-select
                v-model="form.category"
                placeholder="请选择商品分类"
                style="width: 100%"
              >
                <el-option
                  v-for="category in categories"
                  :key="category"
                  :label="category"
                  :value="category"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="商品价格" prop="price">
              <el-input-number
                v-model="form.price"
                placeholder="请输入价格"
                :min="0"
                :max="999999"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="原价">
              <el-input-number
                v-model="form.originalPrice"
                placeholder="原价（可选）"
                :min="0"
                :max="999999"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="库存数量" prop="stock">
              <el-input-number
                v-model="form.stock"
                placeholder="请输入库存"
                :min="0"
                :max="999999"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品状态">
              <el-radio-group v-model="form.status">
                <el-radio :label="1">上架</el-radio>
                <el-radio :label="0">下架</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="商品标签">
              <el-checkbox-group v-model="form.tags">
                <el-checkbox label="hot">热销</el-checkbox>
                <el-checkbox label="sale">促销</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item v-if="form.tags.includes('sale')" label="折扣力度">
          <el-slider
            v-model="form.saleType"
            :min="5"
            :max="10"
            :step="1"
            :marks="{ 5: '5折', 6: '6折', 7: '7折', 8: '8折', 9: '9折', 10: '原价' }"
            style="width: 300px; margin-right: 20px;"
          />
          <span class="sale-info">当前折扣：{{ form.saleType }}折</span>
        </el-form-item>

        <el-form-item label="商品图片" prop="images" required>
          <!-- 现有图片展示 -->
          <div v-if="form.images.length > 0" class="existing-images">
            <div class="image-list">
              <div
                v-for="(image, index) in form.images"
                :key="index"
                class="image-item"
              >
                <el-image
                  :src="image"
                  :alt="`商品图片${index + 1}`"
                  fit="cover"
                  :preview-src-list="form.images"
                  :initial-index="index"
                  preview-teleported
                />
                <div class="image-overlay">
                  <el-button
                    type="danger"
                    :icon="Delete"
                    circle
                    size="small"
                    @click="removeExistingImage(index)"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- 上传新图片 -->
          <el-upload
            ref="uploadRef"
            class="upload-container"
            drag
            multiple
            :auto-upload="false"
            :limit="5"
            :on-change="handleImageChange"
            :on-remove="handleImageRemove"
            :on-exceed="handleExceed"
            accept="image/*"
            list-type="picture-card"
          >
            <div class="upload-area">
              <el-icon class="upload-icon"><Plus /></el-icon>
              <div class="upload-text">添加图片</div>
            </div>
            
            <template #tip>
              <div class="upload-tip">
                支持 JPG、PNG、GIF 格式，最多5张图片，每张不超过 2MB
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="6"
            placeholder="请输入商品详细描述"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="创建时间">
          <el-input :value="formatDate(form.createTime)" disabled />
        </el-form-item>

        <el-form-item label="更新时间">
          <el-input :value="formatDate(form.updateTime)" disabled />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="submitting"
            @click="handleSubmit"
          >
            {{ submitting ? '保存中...' : '保存修改' }}
          </el-button>
          <el-button @click="resetForm">重置</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Plus,
  Delete
} from '@element-plus/icons-vue'
import {
  getProductDetail,
  updateProduct,
  getProductCategories
} from '@/api/product'

const router = useRouter()
const route = useRoute()
const formRef = ref()
const uploadRef = ref()

const loading = ref(true)
const submitting = ref(false)
const categories = ref([])
const originalData = ref({})

const form = reactive({
  id: null,
  name: '',
  category: '',
  price: null,
  originalPrice: null,
  stock: null,
  sales: 0,
  status: 1,
  tags: [],
  saleType: 10,
  images: [],
  description: '',
  createTime: null,
  updateTime: null
})

const rules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 100, message: '商品名称长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入商品价格', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '价格必须大于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存不能为负数', trigger: 'blur' }
  ],
  images: [
    { required: true, message: '请上传至少一张商品图片', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入商品描述', trigger: 'blur' },
    { min: 10, max: 1000, message: '商品描述长度在 10 到 1000 个字符', trigger: 'blur' }
  ]
}

// 计算属性：实际售价
const actualPrice = computed(() => {
  if (form.tags.includes('sale') && form.saleType < 10) {
    return (form.price * form.saleType / 10).toFixed(2)
  }
  return form.price
})

// 格式化日期
const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  return new Date(timestamp).toLocaleString('zh-CN')
}

// 获取商品详情
const fetchProductDetail = async () => {
  const productId = route.params.id
  if (!productId) {
    ElMessage.error('商品ID不存在')
    router.back()
    return
  }

  try {
    const response = await getProductDetail(productId)
    if (response.code === 1) {
      const product = response.data
      
      // 填充表单数据
      Object.assign(form, {
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        originalPrice: product.originalPrice,
        stock: product.stock,
        sales: product.sales,
        status: product.status,
        tags: [],
        saleType: product.saleType,
        images: product.images || [],
        description: product.description,
        createTime: product.createTime,
        updateTime: product.updateTime
      })
      
      // 处理标签
      if (product.hot) form.tags.push('hot')
      if (product.sale) form.tags.push('sale')
      
      // 保存原始数据用于重置
      originalData.value = { ...form }
    } else {
      ElMessage.error('获取商品详情失败')
      router.back()
    }
  } catch (error) {
    ElMessage.error('获取商品详情失败')
    router.back()
  } finally {
    loading.value = false
  }
}

// 获取商品分类
const fetchCategories = async () => {
  try {
    const response = await getProductCategories()
    if (response.code === 1) {
      categories.value = response.data
    }
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

// 移除现有图片
const removeExistingImage = async (index) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这张图片吗？',
      '删除图片',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    form.images.splice(index, 1)
  } catch (error) {
    // 用户取消删除
  }
}

// 处理新图片上传
const handleImageChange = (file, fileList) => {
  const rawFile = file.raw
  
  // 验证文件类型
  if (!rawFile.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  
  // 验证文件大小 (2MB)
  if (rawFile.size > 2 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 2MB！')
    return false
  }
  
  // 创建预览URL
  const reader = new FileReader()
  reader.onload = (e) => {
    file.url = e.target.result
    // 将新图片添加到现有图片列表
    form.images.push(e.target.result)
  }
  reader.readAsDataURL(rawFile)
}

// 处理图片移除
const handleImageRemove = (file, fileList) => {
  // 从form.images中移除对应的图片
  const imageUrl = file.url || file.response?.data?.url
  const index = form.images.indexOf(imageUrl)
  if (index > -1) {
    form.images.splice(index, 1)
  }
}

// 处理文件数量超出限制
const handleExceed = (files, fileList) => {
  const totalImages = form.images.length + fileList.length
  if (totalImages > 5) {
    ElMessage.warning('最多只能上传5张图片')
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    const valid = await formRef.value.validate()
    if (!valid) return
    
    if (form.images.length === 0) {
      ElMessage.error('请至少保留一张商品图片')
      return
    }
    
    submitting.value = true
    
    // 准备提交数据
    const productData = {
      name: form.name,
      category: form.category,
      price: parseFloat(actualPrice.value),
      originalPrice: form.originalPrice || form.price,
      stock: form.stock,
      status: form.status,
      hot: form.tags.includes('hot'),
      sale: form.tags.includes('sale'),
      saleType: form.tags.includes('sale') ? form.saleType : 10,
      images: form.images,
      description: form.description
    }
    
    const response = await updateProduct(form.id, productData)
    
    if (response.code === 1) {
      ElMessage.success('商品更新成功！')
      router.push('/products')
    } else {
      ElMessage.error(response.message || '更新失败')
    }
  } catch (error) {
    console.error('更新失败:', error)
    ElMessage.error('更新失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(form, originalData.value)
  uploadRef.value?.clearFiles()
  ElMessage.info('已重置为原始数据')
}

onMounted(() => {
  fetchCategories()
  fetchProductDetail()
})
</script>

<style scoped>
.product-edit {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.loading-container {
  padding: 20px;
}

.edit-form {
  max-width: 800px;
  margin: 20px 0;
}

.existing-images {
  margin-bottom: 16px;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-item {
  position: relative;
  width: 100px;
  height: 100px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
}

.image-item .el-image {
  width: 100%;
  height: 100%;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.image-item:hover .image-overlay {
  opacity: 1;
}

.upload-container {
  width: 100%;
}

.upload-area {
  width: 100px;
  height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  background-color: #fafafa;
  transition: border-color 0.3s ease;
  cursor: pointer;
}

.upload-area:hover {
  border-color: #409eff;
}

.upload-icon {
  font-size: 24px;
  color: #c0c4cc;
  margin-bottom: 8px;
}

.upload-text {
  font-size: 12px;
  color: #606266;
  text-align: center;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
  line-height: 1.4;
}

.sale-info {
  color: #f56c6c;
  font-weight: bold;
  margin-left: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .edit-form {
    max-width: 100%;
  }
  
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .el-col {
    margin-bottom: 16px;
  }
  
  .image-list {
    gap: 8px;
  }
  
  .image-item {
    width: 80px;
    height: 80px;
  }
  
  .upload-area {
    width: 80px;
    height: 80px;
  }
}

:deep(.el-upload-list--picture-card) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

:deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
}

:deep(.el-upload-list__item) {
  width: 100px;
  height: 100px;
}
</style>