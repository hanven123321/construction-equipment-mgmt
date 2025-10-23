const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  // 创建角色
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin' }
  })

  const operatorRole = await prisma.role.upsert({
    where: { name: 'operator' },
    update: {},
    create: { name: 'operator' }
  })

  // 创建管理员用户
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

  // 创建操作手用户
  const operator = await prisma.user.upsert({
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
          position: '机械操作手'
        }
      }
    }
  })

  // 创建设备
  const equipment1 = await prisma.equipment.create({
    data: {
      name: '挖掘机-001',
      model: 'CAT 320D',
      type: '挖掘机',
      status: 'available',
      location: '工地A区'
    }
  })

  const equipment2 = await prisma.equipment.create({
    data: {
      name: '装载机-001',
      model: 'LW500KV',
      type: '装载机',
      status: 'available',
      location: '工地B区'
    }
  })

  // 创建调度任务
  const schedule = await prisma.schedule.create({
    data: {
      equipmentId: equipment1.id,
      operatorId: operator.id,
      createdById: admin.id,
      planStart: new Date('2024-10-21 08:00:00'),
      planEnd: new Date('2024-10-21 17:00:00'),
      status: 'pending'
    }
  })

  // 创建设备位置记录
  const location = await prisma.equipmentLocation.create({
    data: {
      equipmentId: equipment1.id,
      latitude: 39.9042,
      longitude: 116.4074,
      address: '北京市工地A区'
    }
  })

  console.log('种子数据创建完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
