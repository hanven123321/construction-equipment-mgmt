import request from '@/utils/request'

// 获取调度任务列表
export function getSchedules() {
  return request({
    url: '/api/dispatch/schedules',
    method: 'get'
  })
}

// 创建调度任务
export function createSchedule(data) {
  return request({
    url: '/api/dispatch/schedules',
    method: 'post',
    data
  })
}

// 更新调度任务
export function updateSchedule(id, data) {
  return request({
    url: `/api/dispatch/schedules/${id}`,
    method: 'put',
    data
  })
}

// 删除调度任务
export function deleteSchedule(id) {
  return request({
    url: `/api/dispatch/schedules/${id}`,
    method: 'delete'
  })
}

// 获取设备位置
export function getEquipmentLocation(equipmentId) {
  return request({
    url: `/api/dispatch/equipment/${equipmentId}/location`,
    method: 'get'
  })
}

// 更新设备位置
export function updateEquipmentLocation(equipmentId, data) {
  return request({
    url: `/api/dispatch/equipment/${equipmentId}/location`,
    method: 'post',
    data
  })
}

// 获取工作时长统计
export function getWorkingHours(equipmentId) {
  return request({
    url: `/api/dispatch/equipment/${equipmentId}/working-hours`,
    method: 'get'
  })
}
