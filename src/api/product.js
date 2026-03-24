// 商品管理 API (前端模拟数据)
import { ElMessage } from 'element-plus'

// 模拟商品数据
let mockProducts = [
  {
    id: 1,
    name: '苹果iPhone 15 Pro',
    category: '手机数码',
    price: 7999,
    originalPrice: 8999,
    stock: 50,
    sales: 128,
    status: 1, // 1: 上架, 0: 下架
    hot: true,
    sale: true,
    saleType: 8, // 8折
    description: '苹果最新旗舰手机，搭载A17 Pro芯片',
    images: ['/images/products/iphone15pro.jpg'],
    createTime: Date.now() - 86400000 * 10,
    updateTime: Date.now() - 86400000 * 2
  },
  {
    id: 2,
    name: '华为MateBook X Pro',
    category: '电脑办公',
    price: 8999,
    originalPrice: 9999,
    stock: 30,
    sales: 89,
    status: 1,
    hot: false,
    sale: true,
    saleType: 9,
    description: '华为高端商务笔记本电脑',
    images: ['/images/products/matebook.jpg'],
    createTime: Date.now() - 86400000 * 8,
    updateTime: Date.now() - 86400000 * 1
  },
  {
    id: 3,
    name: '小米13 Ultra',
    category: '手机数码',
    price: 5499,
    originalPrice: 5999,
    stock: 80,
    sales: 256,
    status: 1,
    hot: true,
    sale: false,
    saleType: 10,
    description: '小米影像旗舰手机',
    images: ['/images/products/mi13ultra.jpg'],
    createTime: Date.now() - 86400000 * 15,
    updateTime: Date.now() - 86400000 * 3
  },
  {
    id: 4,
    name: 'AirPods Pro 3',
    category: '数码配件',
    price: 1899,
    originalPrice: 2199,
    stock: 120,
    sales: 445,
    status: 1,
    hot: true,
    sale: true,
    saleType: 8,
    description: '苹果无线降噪耳机',
    images: ['/images/products/airpods.jpg'],
    createTime: Date.now() - 86400000 * 5,
    updateTime: Date.now() - 86400000 * 1
  },
  {
    id: 5,
    name: '戴尔XPS 13',
    category: '电脑办公',
    price: 7299,
    originalPrice: 7999,
    stock: 25,
    sales: 67,
    status: 0, // 下架
    hot: false,
    sale: true,
    saleType: 9,
    description: '戴尔轻薄商务笔记本',
    images: ['/images/products/xps13.jpg'],
    createTime: Date.now() - 86400000 * 20,
    updateTime: Date.now() - 86400000 * 5
  }
]

// 商品分类数据
const categories = [
  '手机数码',
  '电脑办公', 
  '数码配件',
  '家用电器',
  '服装鞋帽',
  '家居用品',
  '图书音像',
  '运动户外'
]

let nextId = 6

// 获取商品列表
export const getProductList = (params = {}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredProducts = [...mockProducts]
      
      // 搜索过滤
      if (params.search) {
        const keyword = params.search.toLowerCase()
        filteredProducts = filteredProducts.filter(product => 
          product.name.toLowerCase().includes(keyword) ||
          product.category.toLowerCase().includes(keyword)
        )
      }
      
      // 分类过滤
      if (params.category) {
        filteredProducts = filteredProducts.filter(product => 
          product.category === params.category
        )
      }
      
      // 状态过滤
      if (params.status !== undefined && params.status !== '') {
        filteredProducts = filteredProducts.filter(product => 
          product.status === parseInt(params.status)
        )
      }
      
      // 排序
      if (params.sortType && params.sortMethod) {
        filteredProducts.sort((a, b) => {
          let aValue = a[params.sortType]
          let bValue = b[params.sortType]
          
          if (params.sortMethod === 'ASC') {
            return aValue > bValue ? 1 : -1
          } else {
            return aValue < bValue ? 1 : -1
          }
        })
      }
      
      // 分页
      const current = parseInt(params.current) || 1
      const pageSize = parseInt(params.pageSize) || 10
      const start = (current - 1) * pageSize
      const end = start + pageSize
      
      resolve({
        code: 1,
        message: '获取商品列表成功',
        data: {
          list: filteredProducts.slice(start, end),
          total: filteredProducts.length,
          current,
          pageSize
        }
      })
    }, 300)
  })
}

// 获取商品详情
export const getProductDetail = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const product = mockProducts.find(p => p.id === parseInt(id))
      if (product) {
        resolve({
          code: 1,
          message: '获取商品详情成功',
          data: product
        })
      } else {
        resolve({
          code: 0,
          message: '商品不存在'
        })
      }
    }, 200)
  })
}

// 添加商品
export const addProduct = (productData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newProduct = {
        id: nextId++,
        ...productData,
        sales: 0,
        createTime: Date.now(),
        updateTime: Date.now()
      }
      
      mockProducts.unshift(newProduct)
      
      resolve({
        code: 1,
        message: '添加商品成功',
        data: newProduct
      })
    }, 500)
  })
}

// 更新商品
export const updateProduct = (id, productData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockProducts.findIndex(p => p.id === parseInt(id))
      if (index !== -1) {
        mockProducts[index] = {
          ...mockProducts[index],
          ...productData,
          updateTime: Date.now()
        }
        
        resolve({
          code: 1,
          message: '更新商品成功',
          data: mockProducts[index]
        })
      } else {
        resolve({
          code: 0,
          message: '商品不存在'
        })
      }
    }, 500)
  })
}

// 删除商品
export const deleteProduct = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockProducts.findIndex(p => p.id === parseInt(id))
      if (index !== -1) {
        mockProducts.splice(index, 1)
        resolve({
          code: 1,
          message: '删除商品成功'
        })
      } else {
        resolve({
          code: 0,
          message: '商品不存在'
        })
      }
    }, 300)
  })
}

// 批量删除商品
export const batchDeleteProducts = (ids) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      mockProducts = mockProducts.filter(p => !ids.includes(p.id))
      resolve({
        code: 1,
        message: `成功删除 ${ids.length} 个商品`
      })
    }, 500)
  })
}

// 切换商品状态
export const toggleProductStatus = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const product = mockProducts.find(p => p.id === parseInt(id))
      if (product) {
        product.status = product.status === 1 ? 0 : 1
        product.updateTime = Date.now()
        
        resolve({
          code: 1,
          message: `商品已${product.status === 1 ? '上架' : '下架'}`,
          data: product
        })
      } else {
        resolve({
          code: 0,
          message: '商品不存在'
        })
      }
    }, 300)
  })
}

// 获取商品分类列表
export const getProductCategories = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 1,
        message: '获取分类列表成功',
        data: categories
      })
    }, 100)
  })
}

// 商品图片上传 (模拟)
export const uploadProductImage = (file) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 模拟图片上传
      const imageName = `product_${Date.now()}_${file.name}`
      resolve({
        code: 1,
        message: '图片上传成功',
        data: {
          url: `/images/products/${imageName}`,
          name: imageName
        }
      })
    }, 1000)
  })
}