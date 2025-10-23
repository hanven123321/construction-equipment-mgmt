import request from '@/utils/request'

export function getEquipmentList() {
  return request({
    url: '/api/equipment',
    method: 'get'
  })
}
