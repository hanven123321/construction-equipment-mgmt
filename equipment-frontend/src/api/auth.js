import request from '@/utils/request'

export function getOperators() {
  return request({
    url: '/api/operators',
    method: 'get'
  })
}
