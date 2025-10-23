// 使用相对路径导入
const reportService = require('./src/services/reportService')

async function testReport() {
  try {
    console.log('开始测试报表生成...')
    
    // 测试设备台账生成
    console.log('生成设备台账...')
    const ledger = await reportService.generateEquipmentLedger()
    console.log(`生成成功，共${ledger.length}台设备`)
    console.log('前2条数据:', JSON.stringify(ledger.slice(0, 2), null, 2))
    
    // 测试保存文件
    console.log('保存文件...')
    const filePath = await reportService.saveReportToFile(ledger, 'test-ledger.json')
    console.log('文件保存成功:', filePath)
    
    // 生成CSV
    console.log('生成CSV...')
    const csvData = reportService.generateCSV(ledger)
    const csvPath = await reportService.saveReportToFile(csvData, 'test-ledger.csv')
    console.log('CSV文件保存成功:', csvPath)
    
    console.log('所有测试完成！')
    
  } catch (error) {
    console.error('测试失败:', error)
    console.error('错误详情:', error.message)
    console.error('错误堆栈:', error.stack)
  }
}

testReport()
