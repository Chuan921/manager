// 订单管理 API (前端模拟数据)
import { ElMessage } from 'element-plus'

// 模拟订单数据
let mockOrders = [
  {
    id: 'ORD202401001',
    userId: 1,
    userName: 'test_user',
    userNickname: '测试用户1',
    status: 'pending', // pending: 待处理, processing: 处理中, shipped: 已发货, delivered: 已送达, cancelled: 已取消
    totalAmount: 7999,
    items: [
      {
        productId: 1,
        productName: '苹果iPhone 15 Pro',
        price: 7999,
        quantity: 1,
        image: '/images/products/iphone15pro.jpg'
      }
    ],
    shipping: {
      name: '张三',
      phone: '13812345678',
      address: '北京市朝阳区xxx街道xxx号'
    },
    remark: '请尽快发货',
    createTime: Date.now() - 86400000 * 2,
    updateTime: Date.now() - 86400000 * 1,
    payTime: Date.now() - 86400000 * 2
  },
  {
    id: 'ORD202401002',
    userId: 2,
    userName: 'user_2',
    userNickname: '测试用户2',
    status: 'processing',
    totalAmount: 10898,
    items: [
      {
        productId: 2,
        productName: '华为MateBook X Pro',
        price: 8999,
        quantity: 1,
        image: '/images/products/matebook.jpg'
      },
      {
        productId: 4,
        productName: 'AirPods Pro 3',
        price: 1899,
        quantity: 1,
        image: '/images/products/airpods.jpg'
      }
    ],
    shipping: {
      name: '李四',
      phone: '13987654321',
      address: '上海市浦东新区xxx路xxx号'
    },
    remark: '',
    createTime: Date.now() - 86400000 * 5,
    updateTime: Date.now() - 86400000 * 3,
    payTime: Date.now() - 86400000 * 5
  },
  {
    id: 'ORD202401003',
    userId: 3,
    userName: 'user_3',
    userNickname: '测试用户3',
    status: 'shipped',
    totalAmount: 5499,
    items: [
      {
        productId: 3,
        productName: '小米13 Ultra',
        price: 5499,
        quantity: 1,
        image: '/images/products/mi13ultra.jpg'
      }
    ],
    shipping: {
      name: '王五',
      phone: '13655558888',
      address: '广州市天河区xxx大厦xxx室'
    },
    remark: '工作日配送',
    trackingNumber: 'SF1234567890',
    createTime: Date.now() - 86400000 * 10,
    updateTime: Date.now() - 86400000 * 2,
    payTime: Date.now() - 86400000 * 10,
    shipTime: Date.now() - 86400000 * 8
  },
  {
    id: 'ORD202401004',
    userId: 1,
    userName: 'test_user',
    userNickname: '测试用户1',
    status: 'delivered',
    totalAmount: 3798,
    items: [
      {
        productId: 4,
        productName: 'AirPods Pro 3',
        price: 1899,
        quantity: 2,
        image: '/images/products/airpods.jpg'
      }
    ],
    shipping: {
      name: '张三',
      phone: '13812345678',
      address: '北京市朝阳区xxx街道xxx号'
    },
    remark: '',
    trackingNumber: 'YT9876543210',
    createTime: Date.now() - 86400000 * 15,
    updateTime: Date.now() - 86400000 * 5,
    payTime: Date.now() - 86400000 * 15,
    shipTime: Date.now() - 86400000 * 12,
    deliverTime: Date.now() - 86400000 * 10
  },
  {
    id: 'ORD202401005',
    userId: 4,
    userName: 'user_4',
    userNickname: '测试用户4',
    status: 'cancelled',
    totalAmount: 7299,
    items: [
      {
        productId: 5,
        productName: '戴尔XPS 13',
        price: 7299,
        quantity: 1,
        image: '/images/products/xps13.jpg'
      }
    ],
    shipping: {
      name: '赵六',
      phone: '13711112222',
      address: '深圳市南山区xxx科技园xxx号'
    },
    remark: '用户主动取消',
    createTime: Date.now() - 86400000 * 7,
    updateTime: Date.now() - 86400000 * 6,
    payTime: null,
    cancelTime: Date.now() - 86400000 * 6,
    cancelReason: '不想要了'
  }
]

// 历史订单数据 (已完成或已取消的订单)
let historyOrders = [
  {
    id: 'ORD202312001',
    userId: 2,
    userName: 'user_2',
    userNickname: '测试用户2',
    status: 'delivered',
    totalAmount: 15998,
    items: [
      {
        productId: 1,
        productName: '苹果iPhone 15 Pro',
        price: 7999,
        quantity: 2,
        image: '/images/products/iphone15pro.jpg'
      }
    ],
    shipping: {
      name: '李四',
      phone: '13987654321',
      address: '上海市浦东新区xxx路xxx号'
    },
    remark: '',
    trackingNumber: 'SF2345678901',
    createTime: Date.now() - 86400000 * 45,
    updateTime: Date.now() - 86400000 * 35,
    payTime: Date.now() - 86400000 * 45,
    shipTime: Date.now() - 86400000 * 42,
    deliverTime: Date.now() - 86400000 * 40
  }
]

// 订单状态映射
const statusMap = {
  pending: '待处理',
  processing: '处理中',
  shipped: '已发货',
  delivered: '已送达',
  cancelled: '已取消'
}

// 获取订单列表
export const getOrderList = (params = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredOrders = [...mockOrders]
      
      // 状态过滤
      if (params.status) {
        filteredOrders = filteredOrders.filter(order => order.status === params.status)
      }
      
      // 搜索过滤 (订单号、用户名)
      if (params.search) {
        const keyword = params.search.toLowerCase()
        filteredOrders = filteredOrders.filter(order => 
          order.id.toLowerCase().includes(keyword) ||
          order.userName.toLowerCase().includes(keyword) ||
          order.userNickname.toLowerCase().includes(keyword)
        )
      }
      
      // 时间范围过滤
      if (params.startTime && params.endTime) {
        filteredOrders = filteredOrders.filter(order => 
          order.createTime >= params.startTime && order.createTime <= params.endTime
        )
      }
      
      // 排序
      filteredOrders.sort((a, b) => {
        if (params.sortType === 'createTime') {
          return params.sortMethod === 'ASC' ? a.createTime - b.createTime : b.createTime - a.createTime
        } else if (params.sortType === 'totalAmount') {
          return params.sortMethod === 'ASC' ? a.totalAmount - b.totalAmount : b.totalAmount - a.totalAmount
        }
        return b.createTime - a.createTime // 默认按创建时间倒序
      })
      
      // 分页
      const current = parseInt(params.current) || 1
      const pageSize = parseInt(params.pageSize) || 10
      const start = (current - 1) * pageSize
      const end = start + pageSize
      
      resolve({
        code: 1,
        message: '获取订单列表成功',
        data: {
          list: filteredOrders.slice(start, end),
          total: filteredOrders.length,
          current,
          pageSize
        }
      })
    }, 300)
  })
}

// 获取历史订单列表
export const getHistoryOrderList = (params = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredOrders = [...historyOrders]
      
      // 搜索过滤
      if (params.search) {
        const keyword = params.search.toLowerCase()
        filteredOrders = filteredOrders.filter(order => 
          order.id.toLowerCase().includes(keyword) ||
          order.userName.toLowerCase().includes(keyword) ||
          order.userNickname.toLowerCase().includes(keyword)
        )
      }
      
      // 排序
      filteredOrders.sort((a, b) => b.updateTime - a.updateTime)
      
      // 分页
      const current = parseInt(params.current) || 1
      const pageSize = parseInt(params.pageSize) || 10
      const start = (current - 1) * pageSize
      const end = start + pageSize
      
      resolve({
        code: 1,
        message: '获取历史订单列表成功',
        data: {
          list: filteredOrders.slice(start, end),
          total: filteredOrders.length,
          current,
          pageSize
        }
      })
    }, 300)
  })
}

// 获取订单详情
export const getOrderDetail = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let order = mockOrders.find(o => o.id === id)
      if (!order) {
        order = historyOrders.find(o => o.id === id)
      }
      
      if (order) {
        resolve({
          code: 1,
          message: '获取订单详情成功',
          data: order
        })
      } else {
        resolve({
          code: 0,
          message: '订单不存在'
        })
      }
    }, 200)
  })
}

// 更新订单状态
export const updateOrderStatus = (id, status, data = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const order = mockOrders.find(o => o.id === id)
      if (order) {
        order.status = status
        order.updateTime = Date.now()
        
        // 根据状态更新相应字段
        if (status === 'shipped' && data.trackingNumber) {
          order.trackingNumber = data.trackingNumber
          order.shipTime = Date.now()
        } else if (status === 'delivered') {
          order.deliverTime = Date.now()
          // 移动到历史订单
          historyOrders.unshift(order)
          const index = mockOrders.findIndex(o => o.id === id)
          mockOrders.splice(index, 1)
        } else if (status === 'cancelled') {
          order.cancelTime = Date.now()
          order.cancelReason = data.reason || '管理员取消'
          // 移动到历史订单
          historyOrders.unshift(order)
          const index = mockOrders.findIndex(o => o.id === id)
          mockOrders.splice(index, 1)
        }
        
        resolve({
          code: 1,
          message: `订单状态已更新为${statusMap[status]}`,
          data: order
        })
      } else {
        resolve({
          code: 0,
          message: '订单不存在'
        })
      }
    }, 500)
  })
}

// 批量处理订单
export const batchProcessOrders = (ids, action, data = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let processedCount = 0
      
      ids.forEach(id => {
        const order = mockOrders.find(o => o.id === id)
        if (order) {
          if (action === 'process') {
            order.status = 'processing'
          } else if (action === 'ship') {
            order.status = 'shipped'
            order.shipTime = Date.now()
            if (data.trackingNumber) {
              order.trackingNumber = data.trackingNumber
            }
          } else if (action === 'cancel') {
            order.status = 'cancelled'
            order.cancelTime = Date.now()
            order.cancelReason = data.reason || '批量取消'
          }
          order.updateTime = Date.now()
          processedCount++
        }
      })
      
      resolve({
        code: 1,
        message: `成功处理 ${processedCount} 个订单`,
        data: { processedCount }
      })
    }, 800)
  })
}

// 获取订单统计数据
export const getOrderStatistics = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const totalOrders = mockOrders.length + historyOrders.length
      const pendingOrders = mockOrders.filter(o => o.status === 'pending').length
      const processingOrders = mockOrders.filter(o => o.status === 'processing').length
      const shippedOrders = mockOrders.filter(o => o.status === 'shipped').length
      const deliveredOrders = [...mockOrders, ...historyOrders].filter(o => o.status === 'delivered').length
      const cancelledOrders = [...mockOrders, ...historyOrders].filter(o => o.status === 'cancelled').length
      
      const totalAmount = [...mockOrders, ...historyOrders]
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, order) => sum + order.totalAmount, 0)
      
      resolve({
        code: 1,
        message: '获取统计数据成功',
        data: {
          totalOrders,
          pendingOrders,
          processingOrders,
          shippedOrders,
          deliveredOrders,
          cancelledOrders,
          totalAmount
        }
      })
    }, 200)
  })
}

export { statusMap }