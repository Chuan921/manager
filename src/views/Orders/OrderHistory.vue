<template>
  <div class="order-history">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>历史订单</span>
          <div class="header-actions">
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
              <el-option label="已完成" value="delivered" />
              <el-option label="已取消" value="cancelled" />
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
            <el-button type="primary" :icon="Download" @click="exportData">
              导出数据
            </el-button>
          </el-col>
        </el-row>
      </div>

      <div class="table-container">
        <el-table
          v-loading="loading"
          :data="orders"
          style="width: 100%"
          stripe
          border
          empty-text="暂无历史订单数据"
          @expand-change="handleExpandChange"
        >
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
                  <div v-if="row.cancelReason" class="detail-row">
                    <span class="label">取消原因：</span>
                    <span>{{ row.cancelReason }}</span>
                  </div>
                  
                  <h4>时间轴</h4>
                  <el-timeline>
                    <el-timeline-item
                      timestamp="下单时间"
                      :date="formatDate(row.createTime)"
                      type="primary"
                    >
                      用户下单
                    </el-timeline-item>
                    
                    <el-timeline-item
                      v-if="row.payTime"
                      timestamp="支付时间"
                      :date="formatDate(row.payTime)"
                      type="success"
                    >
                      支付成功
                    </el-timeline-item>
                    
                    <el-timeline-item
                      v-if="row.shipTime"
                      timestamp="发货时间"
                      :date="formatDate(row.shipTime)"
                      type="warning"
                    >
                      商品发货
                    </el-timeline-item>
                    
                    <el-timeline-item
                      v-if="row.deliverTime"
                      timestamp="送达时间"
                      :date="formatDate(row.deliverTime)"
                      type="success"
                    >
                      订单完成
                    </el-timeline-item>
                    
                    <el-timeline-item
                      v-if="row.cancelTime"
                      timestamp="取消时间"
                      :date="formatDate(row.cancelTime)"
                      type="danger"
                    >
                      订单取消
                    </el-timeline-item>
                  </el-timeline>
                  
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
          
          <el-table-column prop="status" label="最终状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ statusOptions[row.status] }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="完成时间" width="180" align="center">
            <template #default="{ row }">
              {{ formatDate(row.deliverTime || row.cancelTime || row.updateTime) }}
            </template>
          </el-table-column>
          
          <el-table-column prop="createTime" label="下单时间" width="180" align="center">
            <template #default="{ row }">
              {{ formatDate(row.createTime) }}
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template #default="{ row }">
              <el-button
                type="info"
                size="small"
                :icon="View"
                @click="viewOrder(row)"
              >
                详情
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

    <!-- 订单详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="订单详情" width="70%">
      <div v-if="selectedOrder" class="order-detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ selectedOrder.id }}</el-descriptions-item>
          <el-descriptions-item label="最终状态">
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
          <el-descriptions-item v-if="selectedOrder.cancelReason" label="取消原因">
            {{ selectedOrder.cancelReason }}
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

        <el-divider content-position="left">订单时间轴</el-divider>
        <el-timeline>
          <el-timeline-item
            timestamp="下单时间"
            :date="formatDate(selectedOrder.createTime)"
            type="primary"
          >
            用户下单
          </el-timeline-item>
          
          <el-timeline-item
            v-if="selectedOrder.payTime"
            timestamp="支付时间"
            :date="formatDate(selectedOrder.payTime)"
            type="success"
          >
            支付成功
          </el-timeline-item>
          
          <el-timeline-item
            v-if="selectedOrder.shipTime"
            timestamp="发货时间"
            :date="formatDate(selectedOrder.shipTime)"
            type="warning"
          >
            商品发货
          </el-timeline-item>
          
          <el-timeline-item
            v-if="selectedOrder.deliverTime"
            timestamp="送达时间"
            :date="formatDate(selectedOrder.deliverTime)"
            type="success"
          >
            订单完成
          </el-timeline-item>
          
          <el-timeline-item
            v-if="selectedOrder.cancelTime"
            timestamp="取消时间"
            :date="formatDate(selectedOrder.cancelTime)"
            type="danger"
          >
            订单取消
          </el-timeline-item>
        </el-timeline>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Search,
  Refresh,
  View,
  Download
} from '@element-plus/icons-vue'
import {
  getHistoryOrderList,
  statusMap
} from '@/api/order'

const loading = ref(false)
const orders = ref([])
const dateRange = ref([])

// 对话框状态
const detailDialogVisible = ref(false)
const selectedOrder = ref(null)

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

// 获取历史订单列表
const fetchOrders = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      pageSize: pagination.pageSize,
      search: filters.search,
      status: filters.status
    }
    
    // 添加时间范围
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = parseInt(dateRange.value[0])
      params.endTime = parseInt(dateRange.value[1])
    }
    
    const response = await getHistoryOrderList(params)
    if (response.code === 1) {
      orders.value = response.data.list
      pagination.total = response.data.total
    } else {
      ElMessage.error('获取历史订单列表失败')
    }
  } catch (error) {
    ElMessage.error('获取历史订单列表失败')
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

// 展开变化
const handleExpandChange = (row, expanded) => {
  // 可以在这里处理展开事件
}

// 查看订单详情
const viewOrder = (order) => {
  selectedOrder.value = order
  detailDialogVisible.value = true
}

// 导出数据
const exportData = () => {
  if (orders.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  
  // 简单的CSV导出实现
  const headers = ['订单号', '用户名', '订单金额', '订单状态', '下单时间', '完成时间']
  const csvContent = [
    headers.join(','),
    ...orders.value.map(order => [
      order.id,
      order.userName,
      order.totalAmount,
      statusOptions[order.status],
      formatDate(order.createTime),
      formatDate(order.deliverTime || order.cancelTime || order.updateTime)
    ].join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `历史订单_${new Date().toISOString().slice(0, 10)}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('数据导出成功')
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
.order-history {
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
    justify-content: center;
  }
  
  .filter-section .el-col {
    margin-bottom: 12px;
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

:deep(.el-timeline) {
  padding-left: 0;
}

:deep(.el-timeline-item) {
  padding-bottom: 12px;
}

:deep(.el-timeline-item__tail) {
  left: 4px;
}

:deep(.el-timeline-item__node) {
  left: 0;
}

:deep(.el-timeline-item__content) {
  margin-left: 24px;
}
</style>