const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function checkData() {
  console.log('检查数据库数据...')
  
  // 检查角色
  const roles = await prisma.role.findMany()
  console.log('角色:', roles)
  
  // 检查用户
  const users = await prisma.user.findMany({
    include: { profile: true, role: true }
  })
  console.log('用户:', users)
  
  // 检查是否有operator角色用户
  const operatorUsers = users.filter(user => user.role.name === 'operator')
  console.log('操作员用户:', operatorUsers)
}

checkData()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
