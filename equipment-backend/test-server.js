const express = require('express');
const app = express();

console.log('测试服务器启动');

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: '测试服务器工作正常' });
});

app.post('/api/auth/login', (req, res) => {
  console.log('登录API被调用', req.body);
  res.json({ 
    success: true, 
    message: '登录成功',
    data: { token: 'test', user: { id: 1, username: 'admin' } }
  });
});

app.listen(3001, () => {
  console.log('测试服务器运行在 3001 端口');
});
