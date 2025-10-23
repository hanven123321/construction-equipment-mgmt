const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('开始创建设备数据...')
  
  try {
    // 删除所有现有设备
    await prisma.equipment.deleteMany({})
    console.log('已清空设备表')
    
    // 创建新设备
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
    
    console.log('成功创建', equipment.count, '台设备')
    
    // 验证数据
    const allEquipment = await prisma.equipment.findMany()
    console.log('验证 - 设备总数:', allEquipment.length)
    allEquipment.forEach(eq => {
      console.log(`- ${eq.name} (${eq.model}) - ${eq.status}`)
    })
    
  } catch (error) {
    console.error('创建设备失败:', error)
    console.error('错误详情:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
