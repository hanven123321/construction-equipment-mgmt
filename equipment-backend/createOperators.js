const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function createOperators() {
  try {
    // 获取operator角色
    let operatorRole = await prisma.role.findFirst({
      where: { name: 'operator' }
    })
    
    if (!operatorRole) {
      operatorRole = await prisma.role.create({
        data: { name: 'operator' }
      })
      console.log('创建operator角色')
    }
    
    // 创建操作员
    const operators = await Promise.all([
      prisma.user.upsert({
        where: { username: 'operator1' },
        update: {},
        create: {
          username: 'operator1',
          password: '123456',
          roleId: operatorRole.id,
          profile: {
            create: {
              fullName: '张三',
              phone: '13800138000',
              department: '工程部',
              position: '高级操作员'
            }
          }
        },
        include: { profile: true }
      }),
      prisma.user.upsert({
        where: { username: 'operator2' },
        update: {},
        create: {
          username: 'operator2',
          password: '123456',
          roleId: operatorRole.id,
          profile: {
            create: {
              fullName: '李四',
              phone: '13800138001',
              department: '工程部',
              position: '操作员'
            }
          }
        },
        include: { profile: true }
      }),
      prisma.user.upsert({
        where: { username: 'operator3' },
        update: {},
        create: {
          username: 'operator3',
          password: '123456',
          roleId: operatorRole.id,
          profile: {
            create: {
              fullName: '王五',
              phone: '13800138002',
              department: '工程部',
              position: '操作员'
            }
          }
        },
        include: { profile: true }
      })
    ])
    
    console.log('创建操作员成功:', operators.length, '人')
    operators.forEach(op => {
      console.log(`- ${op.username}: ${op.profile.fullName}`)
    })
    
  } catch (error) {
    console.error('创建操作员失败:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createOperators()
