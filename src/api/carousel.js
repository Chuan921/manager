import http from '@/utils/http'

// 获取轮播图列表
export const getCarouselList = () => {
  return http.get('/carousel/list')
}

// 删除轮播图
export const deleteCarousel = (id, imgId) => {
  return http.post('/carousel/backend/remove', { id, imgId })
}

// 添加轮播图
export const addCarousel = (id, formData) => {
  return http.post('/carousel/backend/add', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    params: { id }
  })
}