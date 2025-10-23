const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('开始创建初始数据...');

  // 创建角色
  const roles = await Promise.all([
    prisma.role.upsert({
      where: { name: 'admin' },
      update: {},
      create: { name: 'admin', description: '系统管理员' }
    }),
    prisma.role.upsert({
      where: { name: 'dispatcher' },
      update: {},
      create: { name: 'dispatcher', description: '设备调度员' }
    }),
    prisma.role.upsert({
      where: { name: 'mechanic' },
      update: {},
      create: { name: 'mechanic', description: '维修保养员' }
    }),
    prisma.role.upsert({
      where: { name: 'operator' },
      update: {},
      create: { name: 'operator', description: '设备操作手' }
    }),
    prisma.role.upsert({
      where: { name: 'fuel_manager' },
      update: {},
      create: { name: 'fuel_manager', description: '燃油管理员' }
    })
  ]);

  console.log('角色创建完成:', roles.map(r => r.name));

  // 创建管理员用户
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      roleId: roles.find(r => r.name === 'admin').id,
      profile: {
        create: {
          name: '系统管理员',
          email: 'admin@example.com',
          phone: '13800138000'
        }
      }
    }
  });

  console.log('管理员用户创建完成:', adminUser.username);

  // 创建测试设备
  const equipment = await prisma.equipment.create({
    data: {
      name: '挖掘机-001',
      model: 'CAT 320D',
      serialNumber: 'CAT2024001',
      status: 'AVAILABLE',
      currentOperator: '待分配'
    }
  });

  console.log('测试设备创建完成:', equipment.name);

  console.log('🎉 初始数据创建完成！');
}

main()
  .catch(e => {
    console.error('创建初始数据时出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
