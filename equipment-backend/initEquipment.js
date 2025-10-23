const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function initEquipment() {
  try {
    // 检查是否已有设备
    const existingEquipment = await prisma.equipment.findMany()
    
    if (existingEquipment.length === 0) {
      console.log('创建测试设备数据...')
      
      const equipment = await prisma.equipment.createMany({
        data: [
          {
            name: '挖掘机-001',
            model: 'CAT 320D',
            type: '挖掘机',
            status: 'available',
            location: '工地A区',
            purchaseDate: new Date('2023-01-15')
          },
          {
            name: '装载机-001',
            model: 'LW500KV',
            type: '装载机',
            status: 'available',
            location: '工地B区',
            purchaseDate: new Date('2023-03-20')
          },
          {
            name: '推土机-001',
            model: 'SD16',
            type: '推土机',
            status: 'in_use',
            location: '工地C区',
            purchaseDate: new Date('2022-11-10')
          },
          {
            name: '压路机-001',
            model: 'XR200',
            type: '压路机',
            status: 'maintenance',
            location: '维修车间',
            purchaseDate: new Date('2023-05-08')
          },
          {
            name: '起重机-001',
            model: 'QY25K',
            type: '起重机',
            status: 'available',
            location: '设备仓库',
            purchaseDate: new Date('2023-02-28')
          }
        ]
      })
      
      console.log('创建了', equipment.count, '台设备')
    } else {
      console.log('已有', existingEquipment.length, '台设备')
    }
  } catch (error) {
    console.error('初始化设备数据失败:', error)
  } finally {
    await prisma.$disconnect()
  }
}

initEquipment()
