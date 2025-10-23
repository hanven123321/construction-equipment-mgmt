const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const fs = require('fs')
const path = require('path')

class ReportService {
  async generateEquipmentLedger() {
    try {
      console.log('开始生成设备台账...')
      
      // 简单查询测试
      const equipment = await prisma.equipment.findMany({
        orderBy: { name: 'asc' }
      })
      
      console.log(`查询到 ${equipment.length} 台设备`)

      const ledgerData = equipment.map(eq => ({
        设备编号: eq.id,
        设备名称: eq.name,
        设备型号: eq.model,
        设备类型: eq.type,
        设备状态: this.getStatusText(eq.status),
        当前位置: eq.location || '未知',
        采购日期: eq.purchaseDate ? new Date(eq.purchaseDate).toLocaleDateString('zh-CN') : '未知',
        创建时间: new Date(eq.createdAt).toLocaleDateString('zh-CN')
      }))

      return ledgerData
    } catch (error) {
      console.error('生成设备台账失败:', error)
      throw error
    }
  }

  async saveReportToFile(data, filename) {
    try {
      const projectRoot = process.cwd()
      const reportsDir = path.join(projectRoot, 'reports')
      
      console.log('保存目录:', reportsDir)
      
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true })
      }

      const filePath = path.join(reportsDir, filename)
      const jsonData = JSON.stringify(data, null, 2)
      
      fs.writeFileSync(filePath, jsonData, 'utf8')
      console.log('文件保存成功:', filePath)
      return filePath
    } catch (error) {
      console.error('保存文件失败:', error)
      throw error
    }
  }

  generateCSV(data) {
    if (!data || data.length === 0) return ''
    
    const headers = Object.keys(data[0]).join(',')
    const rows = data.map(item => 
      Object.values(item).map(value => 
        `"${String(value).replace(/"/g, '""')}"`
      ).join(',')
    )
    
    return [headers, ...rows].join('\n')
  }

  getStatusText(status) {
    const statusMap = {
      available: '可用',
      in_use: '使用中',
      maintenance: '维修中',
      broken: '故障'
    }
    return statusMap[status] || status
  }
}

module.exports = new ReportService()
