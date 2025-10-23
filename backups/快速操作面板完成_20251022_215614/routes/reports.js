const express = require('express')
const router = express.Router()
const reportService = require('../services/reportService')
const fs = require('fs')
const path = require('path')

// 生成设备台账报表
router.get('/equipment-ledger', async (req, res) => {
  try {
    console.log('接收到设备台账请求')
    const ledgerData = await reportService.generateEquipmentLedger()
    
    // 保存到文件
    const timestamp = new Date().toISOString().split('T')[0]
    const filename = `equipment-ledger-${timestamp}.json`
    const filePath = await reportService.saveReportToFile(ledgerData, filename)
    
    // 生成CSV文件
    const csvData = reportService.generateCSV(ledgerData)
    const csvFilename = `equipment-ledger-${timestamp}.csv`
    const csvFilePath = await reportService.saveReportToFile(csvData, csvFilename)

    res.json({
      success: true,
      data: ledgerData,
      files: {
        json: filename,
        csv: csvFilename
      },
      message: `设备台账生成成功，共${ledgerData.length}台设备`
    })
  } catch (error) {
    console.error('生成设备台账失败:', error)
    res.status(500).json({
      success: false,
      message: '生成设备台账失败: ' + error.message
    })
  }
})

// 获取报表文件列表
router.get('/files', async (req, res) => {
  try {
    const projectRoot = process.cwd()
    const reportsDir = path.join(projectRoot, 'reports')
    
    if (!fs.existsSync(reportsDir)) {
      return res.json({
        success: true,
        data: [],
        message: '暂无报表文件'
      })
    }

    const files = fs.readdirSync(reportsDir)
      .map(filename => {
        const filePath = path.join(reportsDir, filename)
        const stats = fs.statSync(filePath)
        return {
          filename,
          path: filePath,
          size: stats.size,
          created: stats.birthtime,
          modified: stats.mtime
        }
      })
      .sort((a, b) => new Date(b.modified) - new Date(a.modified))

    res.json({
      success: true,
      data: files,
      message: `获取到${files.length}个报表文件`
    })
  } catch (error) {
    console.error('获取报表文件失败:', error)
    res.status(500).json({
      success: false,
      message: '获取报表文件失败'
    })
  }
})

// 下载报表文件
router.get('/download/:filename', (req, res) => {
  try {
    const filename = req.params.filename
    const projectRoot = process.cwd()
    const filePath = path.join(projectRoot, 'reports', filename)
    
    console.log('下载请求文件:', filename)
    console.log('文件路径:', filePath)
    
    if (!fs.existsSync(filePath)) {
      console.log('文件不存在:', filePath)
      return res.status(404).json({
        success: false,
        message: '文件不存在'
      })
    }

    // 设置下载头信息
    res.setHeader('Content-Type', 'application/octet-stream')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    
    // 发送文件
    const fileStream = fs.createReadStream(filePath)
    fileStream.pipe(res)
    
    fileStream.on('error', (error) => {
      console.error('文件流错误:', error)
      res.status(500).json({
        success: false,
        message: '文件下载失败'
      })
    })
    
  } catch (error) {
    console.error('下载文件失败:', error)
    res.status(500).json({
      success: false,
      message: '下载文件失败: ' + error.message
    })
  }
})

// 查看报表文件内容
router.get('/view/:filename', (req, res) => {
  try {
    const filename = req.params.filename
    const projectRoot = process.cwd()
    const filePath = path.join(projectRoot, 'reports', filename)
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: '文件不存在'
      })
    }

    const content = fs.readFileSync(filePath, 'utf8')
    
    // 如果是JSON文件，解析后返回
    if (filename.endsWith('.json')) {
      const jsonData = JSON.parse(content)
      res.json({
        success: true,
        data: jsonData,
        filename: filename
      })
    } else {
      res.json({
        success: true,
        data: content,
        filename: filename
      })
    }
  } catch (error) {
    console.error('查看文件失败:', error)
    res.status(500).json({
      success: false,
      message: '查看文件失败'
    })
  }
})

module.exports = router
