const XLSX = require('xlsx');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

// 解析 Excel 文件
async function parseExcelFile(filePath) {
  return new Promise((resolve, reject) => {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);
      
      console.log('Excel原始数据条数:', data.length);
      
      // 转换数据格式
      const equipmentData = data.map((row, index) => {
        const equipmentId = row['设备编号'] || row['equipmentId'] || row['编号'] || row['ID'] || `EQ${index + 1}`;
        const equipmentName = row['设备名称'] || row['equipmentName'] || row['名称'] || row['设备名'] || '未知设备';
        const equipmentType = row['设备类型'] || row['equipmentType'] || row['类型'] || '其他';
        const model = row['型号'] || row['model'] || '';
        const manufacturer = row['制造商'] || row['manufacturer'] || row['生产厂家'] || '';
        const purchaseDate = row['采购日期'] || row['purchaseDate'] || row['购买日期'] || '';
        const status = row['状态'] || row['status'] || '可用';
        const location = row['位置'] || row['location'] || row['所在地'] || '';
        
        return {
          equipmentId,
          equipmentName,
          equipmentType,
          model,
          manufacturer,
          purchaseDate,
          status,
          location,
          _row: index + 2
        };
      });
      
      resolve(equipmentData);
    } catch (error) {
      reject(error);
    }
  });
}

// 解析 CSV 文件
async function parseCsvFile(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      reject(new Error('CSV文件不存在'));
      return;
    }

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => {
        results.push(data);
      })
      .on('end', () => {
        console.log('CSV解析完成，数据条数:', results.length);
        
        // 转换数据格式
        const equipmentData = results.map((row, index) => {
          const equipmentId = row['设备编号'] || row['equipmentId'] || row['编号'] || row['ID'] || `EQ${index + 1}`;
          const equipmentName = row['设备名称'] || row['equipmentName'] || row['名称'] || row['设备名'] || '未知设备';
          const equipmentType = row['设备类型'] || row['equipmentType'] || row['类型'] || '其他';
          const model = row['型号'] || row['model'] || '';
          const manufacturer = row['制造商'] || row['manufacturer'] || row['生产厂家'] || '';
          const purchaseDate = row['采购日期'] || row['purchaseDate'] || row['购买日期'] || '';
          const status = row['状态'] || row['status'] || '可用';
          const location = row['位置'] || row['location'] || row['所在地'] || '';
          
          return {
            equipmentId,
            equipmentName,
            equipmentType,
            model,
            manufacturer,
            purchaseDate,
            status,
            location,
            _row: index + 2
          };
        });
        
        console.log('转换后的设备数据条数:', equipmentData.length);
        resolve(equipmentData);
      })
      .on('error', (error) => {
        console.error('CSV解析错误:', error);
        reject(error);
      });
  });
}

// 验证设备数据
function validateEquipmentData(data) {
  const validData = [];
  const invalidData = [];
  const errors = [];

  data.forEach((item, index) => {
    const itemErrors = [];

    // 验证必填字段
    if (!item.equipmentId || item.equipmentId.trim() === '') {
      itemErrors.push('设备编号不能为空');
    }

    if (!item.equipmentName || item.equipmentName.trim() === '') {
      itemErrors.push('设备名称不能为空');
    }

    if (itemErrors.length === 0) {
      validData.push(item);
    } else {
      invalidData.push(item);
      errors.push({
        row: item._row || index + 1,
        errors: itemErrors,
        data: item
      });
    }
  });

  return {
    validData,
    invalidData,
    errors
  };
}

// 导入设备数据
async function importEquipmentData(req, res) {
  try {
    console.log('收到文件上传请求:', req.file);
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择要上传的文件'
      });
    }

    const filePath = req.file.path;
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    
    console.log('文件信息:', {
      originalname: req.file.originalname,
      size: req.file.size,
      extension: fileExtension,
      path: filePath
    });

    let equipmentData = [];

    // 根据文件类型解析数据
    if (fileExtension === '.xlsx' || fileExtension === '.xls') {
      equipmentData = await parseExcelFile(filePath);
    } else if (fileExtension === '.csv') {
      equipmentData = await parseCsvFile(filePath);
    } else {
      // 清理上传的文件
      fs.unlinkSync(filePath);
      return res.status(400).json({
        success: false,
        message: '不支持的文件格式'
      });
    }

    console.log('解析到的数据条数:', equipmentData.length);

    // 验证数据
    const validationResults = validateEquipmentData(equipmentData);
    
    // 返回解析结果
    const response = {
      success: true,
      message: '文件解析成功',
      data: {
        fileName: req.file.originalname,
        totalRecords: equipmentData.length,
        validRecords: validationResults.validData.length,
        invalidRecords: validationResults.invalidData.length,
        preview: validationResults.validData.slice(0, 5),
        validationResults: validationResults.errors
      }
    };

    console.log('返回响应:', response);

    // 清理上传的文件
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (cleanupError) {
      console.error('清理文件失败:', cleanupError);
    }

    res.json(response);

  } catch (error) {
    console.error('导入设备数据错误:', error);
    
    // 清理上传的文件（如果存在）
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      success: false,
      message: '文件处理失败: ' + error.message
    });
  }
}

module.exports = {
  importEquipmentData
};
