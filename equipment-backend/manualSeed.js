const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('开始创建测试数据...')
  
  // 1. 创建角色
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin' }
  })
  console.log('创建管理员角色')

  const operatorRole = await prisma.role.upsert({
    where: { name: 'operator' },
    update: {},
    create: { name: 'operator' }
  })
  console.log('创建操作员角色')

  // 2. 创建管理员
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: 'admin123',
      roleId: adminRole.id,
      profile: {
        create: {
          fullName: '系统管理员',
          email: 'admin@company.com',
          department: 'IT部',
          position: '系统管理员'
        }
      }
    }
  })
  console.log('创建管理员用户')

  // 3. 创建操作员
  const operator1 = await prisma.user.upsert({
    where: { username: 'operator1' },
    update: {},
    create: {
      username: 'operator1',
      password: 'operator123',
      roleId: operatorRole.id,
      profile: {
        create: {
          fullName: '张三',
          phone: '13800138000',
          department: '工程部',
          position: '高级操作员'
        }
      }
    }
  })

  const operator2 = await prisma.user.upsert({
    where: { username: 'operator2' },
    update: {},
    create: {
      username: 'operator2',
      password: 'operator123',
      roleId: operatorRole.id,
      profile: {
        create: {
          fullName: '李四',
          phone: '13800138001',
          department: '工程部',
          position: '操作员'
        }
      }
    }
  })

  const operator3 = await prisma.user.upsert({
    where: { username: 'operator3' },
    update: {},
    create: {
      username: 'operator3',
      password: 'operator123',
      roleId: operatorRole.id,
      profile: {
        create: {
          fullName: '王五',
          phone: '13800138002',
          department: '工程部',
          position: '操作员'
        }
      }
    }
  })
  console.log('创建3个操作员')

  // 4. 创建设备
  const equipment1 = await prisma.equipment.create({
    data: {
      name: '挖掘机-001',
      model: 'CAT 320D',
      type: '挖掘机',
      status: 'available',
      location: '工地A区',
      purchaseDate: new Date('2023-01-15')
    }
  })

  const equipment2 = await prisma.equipment.create({
    data: {
      name: '装载机-001',
      model: 'LW500KV',
      type: '装载机',
      status: 'available',
      location: '工地B区',
      purchaseDate: new Date('2023-03-20')
    }
  })

  const equipment3 = await prisma.equipment.create({
    data: {
      name: '推土机-001',
      model: 'SD16',
      type: '推土机',
      status: 'in_use',
      location: '工地C区',
      purchaseDate: new Date('2022-11-10')
    }
  })

  const equipment4 = await prisma.equipment.create({
    data: {
      name: '压路机-001',
      model: 'XR200',
      type: '压路机',
      status: 'maintenance',
      location: '维修车间',
      purchaseDate: new Date('2023-05-08')
    }
  })

  const equipment5 = await prisma.equipment.create({
    data: {
      name: '起重机-001',
      model: 'QY25K',
      type: '起重机',
      status: 'available',
      location: '设备仓库',
      purchaseDate: new Date('2023-02-28')
    }
  })
  console.log('创建5台设备')

  // 5. 创建调度任务
  const schedule1 = await prisma.schedule.create({
    data: {
      equipmentId: equipment1.id,
      operatorId: operator1.id,
      createdById: admin.id,
      planStart: new Date('2024-10-21 08:00:00'),
      planEnd: new Date('2024-10-21 17:00:00'),
      status: 'pending',
      location: '工地A区土方工程'
    }
  })

  const schedule2 = await prisma.schedule.create({
    data: {
      equipmentId: equipment2.id,
      operatorId: operator2.id,
      createdById: admin.id,
      planStart: new Date('2024-10-22 09:00:00'),
      planEnd: new Date('2024-10-22 18:00:00'),
      status: 'pending',
      location: '工地B区材料搬运'
    }
  })
  console.log('创建2个调度任务')

  // 6. 创建设备位置
  await prisma.equipmentLocation.create({
    data: {
      equipmentId: equipment1.id,
      latitude: 39.9042,
      longitude: 116.4074,
      address: '北京市朝阳区工地A区'
    }
  })

  await prisma.equipmentLocation.create({
    data: {
      equipmentId: equipment2.id,
      latitude: 39.9082,
      longitude: 116.4114,
      address: '北京市朝阳区工地B区'
    }
  })
  console.log('创建设备位置数据')

  console.log('测试数据创建完成！')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
