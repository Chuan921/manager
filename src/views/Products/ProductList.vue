<template>
  <div class="product-list">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>商品管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="$router.push('/products/add')">
              添加商品
            </el-button>
            <el-button type="danger" :icon="Delete" :disabled="selectedProducts.length === 0" @click="batchDelete">
              批量删除
            </el-button>
            <el-button type="default" :icon="Refresh" @click="refreshData">
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选区 -->
      <div class="filter-section">
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-input
              v-model="filters.search"
              placeholder="搜索商品名称或分类"
              :prefix-icon="Search"
              clearable
              @input="handleSearch"
              @clear="handleSearch"
            />
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-select
              v-model="filters.category"
              placeholder="选择分类"
              clearable
              @change="handleFilter"
              style="width: 100%"
            >
              <el-option
                v-for="category in categories"
                :key="category"
                :label="category"
                :value="category"
              />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-select
              v-model="filters.status"
              placeholder="商品状态"
              clearable
              @change="handleFilter"
              style="width: 100%"
            >
              <el-option label="上架" :value="1" />
              <el-option label="下架" :value="0" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-select
              v-model="sortConfig.type"
              placeholder="排序方式"
              @change="handleSort"
              style="width: 100%"
            >
              <el-option label="创建时间" value="createTime" />
              <el-option label="价格" value="price" />
              <el-option label="销量" value="sales" />
              <el-option label="库存" value="stock" />
            </el-select>
          </el-col>
        </el-row>
      </div>

      <div class="table-container">
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="products"
          style="width: 100%"
          stripe
          border
          empty-text="暂无商品数据"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column type="index" label="序号" width="60" align="center" />
          
          <el-table-column label="商品图片" width="100" align="center">
            <template #default="{ row }">
              <el-image
                v-if="row.images && row.images.length > 0"
                :src="row.images[0]"
                :alt="row.name"
                style="width: 60px; height: 60px"
                fit="cover"
                :preview-src-list="row.images"
                preview-teleported
              />
              <span v-else class="no-image">无图片</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="name" label="商品名称" min-width="200" show-overflow-tooltip />
          
          <el-table-column prop="category" label="分类" width="120" align="center" />
          
          <el-table-column label="价格" width="120" align="center">
            <template #default="{ row }">
              <div class="price-info">
                <div class="current-price">¥{{ row.price.toLocaleString() }}</div>
                <div v-if="row.sale && row.originalPrice > row.price" class="original-price">
                  ¥{{ row.originalPrice.toLocaleString() }}
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="stock" label="库存" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="row.stock > 10 ? 'success' : (row.stock > 0 ? 'warning' : 'danger')" size="small">
                {{ row.stock }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="sales" label="销量" width="80" align="center" />
          
          <el-table-column label="标签" width="120" align="center">
            <template #default="{ row }">
              <div class="tags">
                <el-tag v-if="row.hot" type="danger" size="small">热销</el-tag>
                <el-tag v-if="row.sale" type="warning" size="small">
                  {{ row.saleType }}折
                </el-tag>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="status" label="状态" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '上架' : '下架' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="createTime" label="创建时间" width="180" align="center">
            <template #default="{ row }">
              {{ formatDate(row.createTime) }}
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="220" align="center" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                :icon="Edit"
                @click="editProduct(row)"
              >
                编辑
              </el-button>
              
              <el-button
                :type="row.status === 1 ? 'warning' : 'success'"
                size="small"
                :icon="row.status === 1 ? 'OffLine' : 'OnLine'"
                @click="toggleStatus(row)"
              >
                {{ row.status === 1 ? '下架' : '上架' }}
              </el-button>
              
              <el-button
                type="danger"
                size="small"
                :icon="Delete"
                @click="deleteProduct(row)"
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
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Search,
  Refresh,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import {
  getProductList,
  deleteProduct as deleteProductApi,
  batchDeleteProducts,
  toggleProductStatus,
  getProductCategories
} from '@/api/product'

const router = useRouter()
const tableRef = ref()

const loading = ref(false)
const products = ref([])
const selectedProducts = ref([])
const categories = ref([])

const filters = reactive({
  search: '',
  category: '',
  status: ''
})

const sortConfig = reactive({
  type: 'createTime',
  method: 'DESC'
})

const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0
})

// 格式化日期
const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  return new Date(timestamp).toLocaleString('zh-CN')
}

// 获取商品列表
const fetchProducts = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      pageSize: pagination.pageSize,
      search: filters.search,
      category: filters.category,
      status: filters.status,
      sortType: sortConfig.type,
      sortMethod: sortConfig.method
    }
    
    const response = await getProductList(params)
    if (response.code === 1) {
      products.value = response.data.list
      pagination.total = response.data.total
    } else {
      ElMessage.error('获取商品列表失败')
    }
  } catch (error) {
    ElMessage.error('获取商品列表失败')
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

// 搜索处理
const handleSearch = () => {
  pagination.current = 1
  fetchProducts()
}

// 筛选处理
const handleFilter = () => {
  pagination.current = 1
  fetchProducts()
}

// 排序处理
const handleSort = () => {
  sortConfig.method = sortConfig.method === 'ASC' ? 'DESC' : 'ASC'
  pagination.current = 1
  fetchProducts()
}

// 刷新数据
const refreshData = () => {
  filters.search = ''
  filters.category = ''
  filters.status = ''
  sortConfig.type = 'createTime'
  sortConfig.method = 'DESC'
  pagination.current = 1
  fetchProducts()
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedProducts.value = selection
}

// 编辑商品
const editProduct = (product) => {
  router.push(`/products/edit/${product.id}`)
}

// 切换商品状态
const toggleStatus = async (product) => {
  const action = product.status === 1 ? '下架' : '上架'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}商品 "${product.name}" 吗？`,
      `${action}商品`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await toggleProductStatus(product.id)
    if (response.code === 1) {
      ElMessage.success(response.message)
      product.status = product.status === 1 ? 0 : 1
    } else {
      ElMessage.error(response.message || `${action}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
    }
  }
}

// 删除商品
const deleteProduct = async (product) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除商品 "${product.name}" 吗？此操作不可恢复！`,
      '删除商品',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }
    )
    
    const response = await deleteProductApi(product.id)
    if (response.code === 1) {
      ElMessage.success('删除成功')
      fetchProducts()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量删除
const batchDelete = async () => {
  if (selectedProducts.value.length === 0) {
    ElMessage.warning('请选择要删除的商品')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedProducts.value.length} 个商品吗？此操作不可恢复！`,
      '批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error'
      }
    )
    
    const ids = selectedProducts.value.map(item => item.id)
    const response = await batchDeleteProducts(ids)
    if (response.code === 1) {
      ElMessage.success(response.message)
      selectedProducts.value = []
      tableRef.value.clearSelection()
      fetchProducts()
    } else {
      ElMessage.error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

// 处理页面大小变化
const handleSizeChange = (newSize) => {
  pagination.pageSize = newSize
  pagination.current = 1
  fetchProducts()
}

// 处理当前页变化
const handleCurrentChange = (newPage) => {
  pagination.current = newPage
  fetchProducts()
}

onMounted(() => {
  fetchCategories()
  fetchProducts()
})
</script>

<style scoped>
.product-list {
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

.filter-section {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.table-container {
  margin: 20px 0;
}

.no-image {
  color: #909399;
  font-size: 12px;
}

.price-info {
  text-align: center;
}

.current-price {
  font-weight: bold;
  color: #f56c6c;
}

.original-price {
  font-size: 12px;
  color: #909399;
  text-decoration: line-through;
  margin-top: 2px;
}

.tags {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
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
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .filter-section .el-col {
    margin-bottom: 12px;
  }
  
  .el-table {
    font-size: 12px;
  }
  
  .el-button--small {
    padding: 4px 8px;
    font-size: 11px;
  }
  
  .tags {
    flex-direction: row;
  }
}
</style>