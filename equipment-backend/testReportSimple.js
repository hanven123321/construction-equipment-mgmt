try {
  console.log('测试报表服务导入...')
  const reportService = require('./src/services/reportService')
  console.log('报表服务导入成功')
  
  // 测试生成台账
  reportService.generateEquipmentLedger()
    .then(data => {
      console.log('设备台账生成成功，数据条数:', data.length)
      
      // 测试保存
      return reportService.saveReportToFile(data, 'test-report.json')
    })
    .then(filePath => {
      console.log('文件保存成功:', filePath)
    })
    .catch(error => {
      console.error('测试失败:', error)
    })
    
} catch (error) {
  console.error('导入失败:', error)
}
