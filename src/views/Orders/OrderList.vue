<template>
  <div class="order-list">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="DataAnalysis" @click="showStatistics">
              数据统计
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
              placeholder="搜索订单号或用户"
              :prefix-icon="Search"
              clearable
              @input="handleSearch"
              @clear="handleSearch"
            />
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-select
              v-model="filters.status"
              placeholder="订单状态"
              clearable
              @change="handleFilter"
              style="width: 100%"
            >
              <el-option
                v-for="(label, value) in statusOptions"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="x"
              @change="handleDateChange"
              style="width: 100%"
            />
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-button
              type="danger"
              :icon="Delete"
              :disabled="selectedOrders.length === 0"
              @click="batchProcess('cancel')"
            >
              批量取消
            </el-button>
          </el-col>
        </el-row>
      </div>

      <div class="table-container">
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="orders"
          style="width: 100%"
          stripe
          border
          empty-text="暂无订单数据"
          @selection-change="handleSelectionChange"
          @expand-change="handleExpandChange"
        >
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column type="expand" width="30">
            <template #default="{ row }">
              <div class="expand-content">
                <div class="order-details">
                  <h4>订单详情</h4>
                  <div class="detail-row">
                    <span class="label">收货信息：</span>
                    <span>{{ row.shipping.name }} | {{ row.shipping.phone }} | {{ row.shipping.address }}</span>
                  </div>
                  <div v-if="row.remark" class="detail-row">
                    <span class="label">订单备注：</span>
                    <span>{{ row.remark }}</span>
                  </div>
                  <div v-if="row.trackingNumber" class="detail-row">
                    <span class="label">物流单号：</span>
                    <span>{{ row.trackingNumber }}</span>
                  </div>
                  
                  <h4>商品详情</h4>
                  <div class="product-list">
                    <div v-for="item in row.items" :key="item.productId" class="product-item">
                      <el-image
                        v-if="item.image"
                        :src="item.image"
                        :alt="item.productName"
                        style="width: 60px; height: 60px"
                        fit="cover"
                      />
                      <div class="product-info">
                        <div class="product-name">{{ item.productName }}</div>
                        <div class="product-detail">
                          <span>单价：¥{{ item.price.toLocaleString() }}</span>
                          <span>数量：{{ item.quantity }}</span>
                          <span>小计：¥{{ (item.price * item.quantity).toLocaleString() }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="id" label="订单号" width="140" align="center" />
          
          <el-table-column label="用户信息" width="150" align="center">
            <template #default="{ row }">
              <div class="user-info">
                <div class="username">{{ row.userName }}</div>
                <div class="nickname">{{ row.userNickname }}</div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="订单金额" width="120" align="center">
            <template #default="{ row }">
              <div class="amount">¥{{ row.totalAmount.toLocaleString() }}</div>
            </template>
          </el-table-column>
          
          <el-table-column label="商品信息" min-width="200">
            <template #default="{ row }">
              <div class="items-preview">
                <div v-for="(item, index) in row.items.slice(0, 2)" :key="index" class="item-preview">
                  {{ item.productName }} × {{ item.quantity }}
                </div>
                <div v-if="row.items.length > 2" class="more-items">
                  等{{ row.items.length }}件商品
                </div>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column prop="status" label="订单状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ statusOptions[row.status] }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="createTime" label="下单时间" width="180" align="center">
            <template #default="{ row }">
              {{ formatDate(row.createTime) }}
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template #default="{ row }">
              <div class="action-buttons">
                <el-button
                  v-if="row.status === 'pending'"
                  type="primary"
                  size="small"
                  @click="updateStatus(row, 'processing')"
                >
                  接单
                </el-button>
                
                <el-button
                  v-if="row.status === 'processing'"
                  type="success"
                  size="small"
                  @click="shipOrder(row)"
                >
                  发货
                </el-button>
                
                <el-button
                  v-if="row.status === 'shipped'"
                  type="warning"
                  size="small"
                  @click="updateStatus(row, 'delivered')"
                >
                  确认送达
                </el-button>
                
                <el-button
                  v-if="['pending', 'processing'].includes(row.status)"
                  type="danger"
                  size="small"
                  @click="cancelOrder(row)"
                >
                  取消
                </el-button>
                
                <el-button
                  type="info"
                  size="small"
                  :icon="View"
                  @click="viewOrder(row)"
                >
                  详情
                </el-button>
              </div>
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

    <!-- 发货对话框 -->
    <el-dialog v-model="shipDialogVisible" title="订单发货" width="500px">
      <el-form :model="shipForm" label-width="100px">
        <el-form-item label="物流单号" required>
          <el-input
            v-model="shipForm.trackingNumber"
            placeholder="请输入物流单号"
            maxlength="50"
          />
        </el-form-item>
        <el-form-item label="发货备注">
          <el-input
            v-model="shipForm.remark"
            type="textarea"
            :rows="3"
            placeholder="发货备注（可选）"
            maxlength="200"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="shipDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="shipLoading" @click="confirmShip">
          确认发货
        </el-button>
      </template>
    </el-dialog>

    <!-- 统计数据对话框 -->
    <el-dialog v-model="statisticsVisible" title="订单统计" width="600px">
      <div v-loading="statisticsLoading" class="statistics-content">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-statistic title="总订单数" :value="statistics.totalOrders" />
          </el-col>
          <el-col :span="12">
            <el-statistic title="总金额" :value="statistics.totalAmount" prefix="¥" />
          </el-col>
        </el-row>
        
        <el-divider />
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-statistic title="待处理" :value="statistics.pendingOrders" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="处理中" :value="statistics.processingOrders" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="已发货" :value="statistics.shippedOrders" />
          </el-col>
        </el-row>
        
        <el-divider />
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-statistic title="已完成" :value="statistics.deliveredOrders" />
          </el-col>
          <el-col :span="12">
            <el-statistic title="已取消" :value="statistics.cancelledOrders" />
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button @click="statisticsVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 订单详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="订单详情" width="70%">
      <div v-if="selectedOrder" class="order-detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ selectedOrder.id }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getStatusType(selectedOrder.status)">
              {{ statusOptions[selectedOrder.status] }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="用户名">{{ selectedOrder.userName }}</el-descriptions-item>
          <el-descriptions-item label="用户昵称">{{ selectedOrder.userNickname }}</el-descriptions-item>
          <el-descriptions-item label="订单金额">¥{{ selectedOrder.totalAmount.toLocaleString() }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ formatDate(selectedOrder.createTime) }}</el-descriptions-item>
          <el-descriptions-item v-if="selectedOrder.payTime" label="支付时间">
            {{ formatDate(selectedOrder.payTime) }}
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedOrder.shipTime" label="发货时间">
            {{ formatDate(selectedOrder.shipTime) }}
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedOrder.deliverTime" label="送达时间">
            {{ formatDate(selectedOrder.deliverTime) }}
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedOrder.cancelTime" label="取消时间">
            {{ formatDate(selectedOrder.cancelTime) }}
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedOrder.trackingNumber" label="物流单号">
            {{ selectedOrder.trackingNumber }}
          </el-descriptions-item>
          <el-descriptions-item v-if="selectedOrder.remark" label="订单备注">
            {{ selectedOrder.remark }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">收货信息</el-divider>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="收货人">{{ selectedOrder.shipping.name }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ selectedOrder.shipping.phone }}</el-descriptions-item>
          <el-descriptions-item label="收货地址">{{ selectedOrder.shipping.address }}</el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">商品信息</el-divider>
        <el-table :data="selectedOrder.items" border>
          <el-table-column label="商品图片" width="100" align="center">
            <template #default="{ row }">
              <el-image
                v-if="row.image"
                :src="row.image"
                :alt="row.productName"
                style="width: 60px; height: 60px"
                fit="cover"
              />
            </template>
          </el-table-column>
          <el-table-column prop="productName" label="商品名称" />
          <el-table-column prop="price" label="单价" width="100" align="center">
            <template #default="{ row }">
              ¥{{ row.price.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="80" align="center" />
          <el-table-column label="小计" width="120" align="center">
            <template #default="{ row }">
              ¥{{ (row.price * row.quantity).toLocaleString() }}
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  Refresh,
  Delete,
  View,
  DataAnalysis
} from '@element-plus/icons-vue'
import {
  getOrderList,
  updateOrderStatus,
  batchProcessOrders,
  getOrderStatistics,
  statusMap
} from '@/api/order'

const tableRef = ref()

const loading = ref(false)
const shipLoading = ref(false)
const statisticsLoading = ref(false)
const orders = ref([])
const selectedOrders = ref([])
const dateRange = ref([])

// 对话框状态
const shipDialogVisible = ref(false)
const statisticsVisible = ref(false)
const detailDialogVisible = ref(false)

// 选中的订单和统计数据
const selectedOrder = ref(null)
const statistics = ref({})
const currentShipOrder = ref(null)

// 发货表单
const shipForm = reactive({
  trackingNumber: '',
  remark: ''
})

const filters = reactive({
  search: '',
  status: ''
})

const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0
})

// 订单状态选项
const statusOptions = statusMap

// 获取状态标签类型
const getStatusType = (status) => {
  const typeMap = {
    pending: 'warning',
    processing: 'primary',
    shipped: 'success',
    delivered: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
}

// 格式化日期
const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  return new Date(timestamp).toLocaleString('zh-CN')
}

// 获取订单列表
const fetchOrders = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      pageSize: pagination.pageSize,
      search: filters.search,
      status: filters.status,
      sortType: 'createTime',
      sortMethod: 'DESC'
    }
    
    // 添加时间范围
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = parseInt(dateRange.value[0])
      params.endTime = parseInt(dateRange.value[1])
    }
    
    const response = await getOrderList(params)
    if (response.code === 1) {
      orders.value = response.data.list
      pagination.total = response.data.total
    } else {
      ElMessage.error('获取订单列表失败')
    }
  } catch (error) {
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  pagination.current = 1
  fetchOrders()
}

// 筛选处理
const handleFilter = () => {
  pagination.current = 1
  fetchOrders()
}

// 日期范围变化
const handleDateChange = () => {
  pagination.current = 1
  fetchOrders()
}

// 刷新数据
const refreshData = () => {
  filters.search = ''
  filters.status = ''
  dateRange.value = []
  pagination.current = 1
  fetchOrders()
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedOrders.value = selection
}

// 展开变化
const handleExpandChange = (row, expanded) => {
  // 可以在这里处理展开事件
}

// 更新订单状态
const updateStatus = async (order, newStatus) => {
  const statusText = statusOptions[newStatus]
  
  try {
    await ElMessageBox.confirm(
      `确定要将订单 "${order.id}" 状态更新为 "${statusText}" 吗？`,
      '更新订单状态',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await updateOrderStatus(order.id, newStatus)
    if (response.code === 1) {
      ElMessage.success(response.message)
      fetchOrders()
    } else {
      ElMessage.error(response.message || '状态更新失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败')
    }
  }
}

// 发货订单
const shipOrder = (order) => {
  currentShipOrder.value = order
  shipForm.trackingNumber = ''
  shipForm.remark = ''
  shipDialogVisible.value = true
}

// 确认发货
const confirmShip = async () => {
  if (!shipForm.trackingNumber.trim()) {
    ElMessage.error('请输入物流单号')
    return
  }
  
  shipLoading.value = true
  try {
    const response = await updateOrderStatus(
      currentShipOrder.value.id,
      'shipped',
      {
        trackingNumber: shipForm.trackingNumber,
        remark: shipForm.remark
      }
    )
    
    if (response.code === 1) {
      ElMessage.success('订单已发货')
      shipDialogVisible.value = false
      fetchOrders()
    } else {
      ElMessage.error(response.message || '发货失败')
    }
  } catch (error) {
    ElMessage.error('发货失败')
  } finally {
    shipLoading.value = false
  }
}

// 取消订单
const cancelOrder = async (order) => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      `确定要取消订单 "${order.id}" 吗？请输入取消原因：`,
      '取消订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入取消原因',
        inputValidator: (value) => {
          if (!value || !value.trim()) {
            return '请输入取消原因'
          }
          return true
        }
      }
    )
    
    const response = await updateOrderStatus(order.id, 'cancelled', { reason })
    if (response.code === 1) {
      ElMessage.success('订单已取消')
      fetchOrders()
    } else {
      ElMessage.error(response.message || '取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消失败')
    }
  }
}

// 查看订单详情
const viewOrder = (order) => {
  selectedOrder.value = order
  detailDialogVisible.value = true
}

// 批量处理
const batchProcess = async (action) => {
  if (selectedOrders.value.length === 0) {
    ElMessage.warning('请选择要处理的订单')
    return
  }
  
  const actionText = action === 'cancel' ? '取消' : '处理'
  
  try {
    let reason = ''
    if (action === 'cancel') {
      const result = await ElMessageBox.prompt(
        `确定要批量${actionText}选中的 ${selectedOrders.value.length} 个订单吗？请输入取消原因：`,
        `批量${actionText}`,
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputPlaceholder: '请输入取消原因'
        }
      )
      reason = result.value
    } else {
      await ElMessageBox.confirm(
        `确定要批量${actionText}选中的 ${selectedOrders.value.length} 个订单吗？`,
        `批量${actionText}`,
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
    }
    
    const ids = selectedOrders.value.map(order => order.id)
    const response = await batchProcessOrders(ids, action, { reason })
    
    if (response.code === 1) {
      ElMessage.success(response.message)
      selectedOrders.value = []
      tableRef.value.clearSelection()
      fetchOrders()
    } else {
      ElMessage.error(response.message || `批量${actionText}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`批量${actionText}失败`)
    }
  }
}

// 显示统计数据
const showStatistics = async () => {
  statisticsVisible.value = true
  statisticsLoading.value = true
  
  try {
    const response = await getOrderStatistics()
    if (response.code === 1) {
      statistics.value = response.data
    } else {
      ElMessage.error('获取统计数据失败')
    }
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  } finally {
    statisticsLoading.value = false
  }
}

// 处理页面大小变化
const handleSizeChange = (newSize) => {
  pagination.pageSize = newSize
  pagination.current = 1
  fetchOrders()
}

// 处理当前页变化
const handleCurrentChange = (newPage) => {
  pagination.current = newPage
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.order-list {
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

.user-info {
  text-align: center;
}

.username {
  font-weight: bold;
  color: #303133;
}

.nickname {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.amount {
  font-weight: bold;
  color: #f56c6c;
  font-size: 16px;
}

.items-preview {
  line-height: 1.5;
}

.item-preview {
  font-size: 13px;
  color: #606266;
  margin-bottom: 2px;
}

.more-items {
  font-size: 12px;
  color: #909399;
  font-style: italic;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.action-buttons .el-button {
  margin: 0;
}

.expand-content {
  padding: 20px;
  background-color: #f8f9fa;
}

.order-details h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 14px;
}

.detail-row {
  margin-bottom: 8px;
  line-height: 1.5;
}

.detail-row .label {
  font-weight: bold;
  color: #606266;
  margin-right: 8px;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background-color: white;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.product-info {
  flex: 1;
}

.product-name {
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.product-detail {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #606266;
}

.statistics-content {
  min-height: 200px;
}

.order-detail-content {
  max-height: 70vh;
  overflow-y: auto;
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
  
  .action-buttons {
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .action-buttons .el-button {
    flex: 1;
    min-width: 60px;
  }
  
  .product-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .product-detail {
    flex-direction: column;
    gap: 4px;
  }
}
</style>