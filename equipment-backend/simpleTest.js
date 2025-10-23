console.log('开始简单测试...')

// 直接测试文件操作
const fs = require('fs')
const path = require('path')

try {
  const projectRoot = process.cwd()
  const reportsDir = path.join(projectRoot, 'reports')
  console.log('项目根目录:', projectRoot)
  console.log('报表目录:', reportsDir)
  
  // 创建目录
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true })
    console.log('目录创建成功')
  }
  
  // 创建测试文件
  const testData = { message: '测试数据', timestamp: new Date().toISOString() }
  const filePath = path.join(reportsDir, 'simple-test.json')
  fs.writeFileSync(filePath, JSON.stringify(testData, null, 2))
  console.log('测试文件创建成功:', filePath)
  
  // 验证文件
  const content = fs.readFileSync(filePath, 'utf8')
  console.log('文件内容:', content)
  
} catch (error) {
  console.error('测试失败:', error)
}
