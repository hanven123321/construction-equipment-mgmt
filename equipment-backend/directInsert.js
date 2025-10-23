const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'prisma', 'dev.db');
const db = new sqlite3.Database(dbPath);

const equipmentData = [
  ['挖掘机-001', 'CAT 320D', '挖掘机', 'available', '工地A区', '2023-01-15'],
  ['装载机-001', 'LW500KV', '装载机', 'available', '工地B区', '2023-03-20'],
  ['推土机-001', 'SD16', '推土机', 'in_use', '工地C区', '2022-11-10'],
  ['压路机-001', 'XR200', '压路机', 'maintenance', '维修车间', '2023-05-08'],
  ['起重机-001', 'QY25K', '起重机', 'available', '设备仓库', '2023-02-28']
];

db.serialize(() => {
  // 清空现有数据
  db.run('DELETE FROM equipment');
  
  // 插入新数据
  const stmt = db.prepare(`
    INSERT INTO equipment (name, model, type, status, location, "purchaseDate", "createdAt", "updatedAt")
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  
  equipmentData.forEach(data => {
    stmt.run(data, (err) => {
      if (err) console.error('插入错误:', err);
    });
  });
  
  stmt.finalize();
  
  // 查询验证
  db.all('SELECT * FROM equipment', (err, rows) => {
    if (err) {
      console.error('查询错误:', err);
    } else {
      console.log('设备数据:');
      rows.forEach(row => {
        console.log(`- ${row.name} (${row.model}) - ${row.status}`);
      });
      console.log('总共', rows.length, '台设备');
    }
    db.close();
  });
});
