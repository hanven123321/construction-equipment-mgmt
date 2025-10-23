<template>
  <div class="login-container">
    <!-- 央企风格背景 -->
    <div class="enterprise-background">
      <div class="background-overlay"></div>
      <div class="enterprise-pattern"></div>
    </div>

    <!-- 主登录区域 -->
    <div class="login-main">
<!-- 左侧央企品牌区 -->
<div class="enterprise-brand">
  <div class="brand-content">
    <!-- 国徽风格Logo -->
    <div class="national-logo">
      <div class="logo-circle">
        <el-icon size="48"><Opportunity /></el-icon>
      </div>
    </div>
    
    <h1 class="enterprise-title">阿联酋阿布扎比中岛公园</h1>
    <h2 class="system-title">设备管理系统</h2>
    <p class="enterprise-subtitle">Equipment Management System</p>
    
    <!-- 央企特色装饰 -->
    <div class="enterprise-features">
      <div class="feature-item">
        <div class="feature-icon">
          <el-icon><Check /></el-icon>
        </div>
        <span>设备管理系统试点项目</span>
      </div>
      <div class="feature-item">
        <div class="feature-icon">
          <el-icon><Check /></el-icon>
        </div>
        <span>央企标准管理体系</span>
      </div>
      <div class="feature-item">
        <div class="feature-icon">
          <el-icon><Check /></el-icon>
        </div>
        <span>安全生产责任制度</span>
      </div>
    </div>

    <!-- 项目信息 -->
    <div class="project-info">
      <div class="project-badge">设备部</div>
      <p class="project-name">设备管理系统</p>
    </div>
  </div>
</div>

      <!-- 右侧登录入口 -->
      <div class="login-entries-section">
        <div class="entries-header">
          <h3>系统登录</h3>
          <p>请选择您的身份入口</p>
        </div>

        <div class="entries-container">
          <!-- 管理员入口 -->
          <div class="entry-card admin-card" @click="showLoginDialog('admin')">
            <div class="card-header">
              <div class="card-icon">
                <el-icon size="28"><User /></el-icon>
              </div>
              <div class="card-badge">最高权限</div>
            </div>
            <div class="card-content">
              <h4>管理员入口</h4>
              <p>系统管理、用户管理、数据维护、权限配置</p>
            </div>
            <div class="card-footer">
              <span class="enter-text">进入系统</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>

          <!-- 设备调度入口 -->
          <div class="entry-card dispatch-card" @click="showLoginDialog('dispatch')">
            <div class="card-header">
              <div class="card-icon">
                <el-icon size="28"><DataBoard /></el-icon>
              </div>
              <div class="card-badge">生产调度</div>
            </div>
            <div class="card-content">
              <h4>设备调度入口</h4>
              <p>设备调度、任务分配、状态监控、作业管理</p>
            </div>
            <div class="card-footer">
              <span class="enter-text">进入系统</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>

          <!-- 燃油管理入口 -->
          <div class="entry-card fuel-card" @click="showLoginDialog('fuel')">
            <div class="card-header">
              <div class="card-icon">
                <el-icon size="28"><TrendCharts /></el-icon>
              </div>
              <div class="card-badge">成本控制</div>
            </div>
            <div class="card-content">
              <h4>燃油管理入口</h4>
              <p>燃油消耗、油料管理、成本统计、节能分析</p>
            </div>
            <div class="card-footer">
              <span class="enter-text">进入系统</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </div>

        <!-- 版权信息 -->
        <div class="enterprise-copyright">
          <div class="copyright-content">
            <p>版权归阿联酋阿布扎比中岛公园项目部所有</p>
            <p>设计人柴崇庆</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 登录对话框 -->
    <el-dialog
      v-model="showLoginForm"
      :title="loginTitle"
      width="420px"
      :before-close="handleClose"
      align-center
      class="enterprise-dialog"
    >
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        label-width="90px"
        class="login-form"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            @keyup.enter="handleLogin"
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          >
            <template #prefix>
              <el-icon><Lock /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleLogin"
            class="enterprise-login-btn"
          >
            {{ loading ? '登录中...' : '登录系统' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Opportunity,
  User,
  Lock,
  Check,
  ArrowRight,
  DataBoard,
  TrendCharts
} from '@element-plus/icons-vue'

export default {
  name: 'LoginPage',
  components: {
    Opportunity,
    User,
    Lock,
    Check,
    ArrowRight,
    DataBoard,
    TrendCharts
  },
  setup() {
    const router = useRouter()
    const loginFormRef = ref()
    const showLoginForm = ref(false)
    const loading = ref(false)
    const currentLoginType = ref('')

    // 登录表单
    const loginForm = reactive({
      username: '',
      password: ''
    })

    // 表单验证规则
    const loginRules = {
      username: [
        { required: true, message: '请输入用户名', trigger: 'blur' }
      ],
      password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, message: '密码长度至少6位', trigger: 'blur' }
      ]
    }

    // 登录标题
    const loginTitle = computed(() => {
      const titles = {
        admin: '管理员登录 - 系统管理',
        dispatch: '设备调度登录 - 生产管理',
        fuel: '燃油管理登录 - 成本控制'
      }
      return titles[currentLoginType.value] || '系统登录'
    })

    // 用户账户配置
    const userAccounts = {
      admin: [
        { username: 'admin', password: 'admin123', role: 'admin', name: '系统管理员' },
        { username: 'manager1', password: 'manager123', role: 'admin', name: '项目经理' }
      ],
      dispatch: [
        { username: 'dispatcher1', password: 'dispatch123', role: 'dispatcher', name: '调度员张三' },
        { username: 'dispatcher2', password: 'dispatch456', role: 'dispatcher', name: '调度员李四' }
      ],
      fuel: [
        { username: 'fuel1', password: 'fuel123', role: 'fuel', name: '油料管理员王五' },
        { username: 'fuel2', password: 'fuel456', role: 'fuel', name: '油料管理员赵六' }
      ]
    }

    // 显示登录对话框
    const showLoginDialog = (type) => {
      currentLoginType.value = type
      showLoginForm.value = true
      // 重置表单
      loginForm.username = ''
      loginForm.password = ''
    }

    // 处理登录
    const handleLogin = async () => {
      if (!loginFormRef.value) return

      try {
        await loginFormRef.value.validate()
        loading.value = true

        // 模拟登录验证
        const accounts = userAccounts[currentLoginType.value] || []
        const user = accounts.find(acc => 
          acc.username === loginForm.username && 
          acc.password === loginForm.password
        )

        if (user) {
          // 保存用户信息到本地存储
          localStorage.setItem('token', 'mock-token-' + Date.now())
          localStorage.setItem('user', JSON.stringify(user))
          
          ElMessage.success(`欢迎回来，${user.name}同志！`)
          
          // 根据用户类型跳转到不同页面
          let redirectPath = '/'
          if (user.role === 'admin') {
            redirectPath = '/dispatch' // 管理员可以访问所有页面
          } else if (user.role === 'dispatcher') {
            redirectPath = '/dispatch' // 调度员只能访问调度页面
          } else if (user.role === 'fuel') {
            redirectPath = '/fuel' // 油料管理员跳转到燃油管理页面
          }
          
          router.push(redirectPath)
        } else {
          ElMessage.error('用户名或密码错误，请重新输入')
        }
      } catch (error) {
        console.error('登录失败:', error)
        if (error !== 'cancel') {
          ElMessage.error('登录失败，请检查用户名和密码')
        }
      } finally {
        loading.value = false
      }
    }

    // 处理对话框关闭
    const handleClose = (done) => {
      loginFormRef.value?.resetFields()
      done()
    }

    return {
      loginFormRef,
      showLoginForm,
      loading,
      loginForm,
      loginRules,
      loginTitle,
      showLoginDialog,
      handleLogin,
      handleClose
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0c1e3e 0%, #1a3a6d 50%, #0c1e3e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  font-family: "Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif;
}

.enterprise-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 10% 20%, rgba(30, 80, 150, 0.4) 0%, transparent 50%),
    radial-gradient(circle at 90% 80%, rgba(20, 60, 120, 0.3) 0%, transparent 50%);
}

.enterprise-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(30deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)),
    linear-gradient(150deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)),
    linear-gradient(30deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)),
    linear-gradient(150deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)),
    linear-gradient(60deg, rgba(255,255,255,0.1) 25%, transparent 25.5%, transparent 75%, rgba(255,255,255,0.1) 75%, rgba(255,255,255,0.1)),
    linear-gradient(60deg, rgba(255,255,255,0.1) 25%, transparent 25.5%, transparent 75%, rgba(255,255,255,0.1) 75%, rgba(255,255,255,0.1));
  background-size: 80px 140px;
  background-position: 0 0, 0 0, 40px 70px, 40px 70px, 0 0, 40px 70px;
  opacity: 0.1;
}

.login-main {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  max-width: 1200px;
  width: 95%;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  overflow: hidden;
  min-height: 700px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.enterprise-brand {
  background: linear-gradient(135deg, #0c1e3e 0%, #1a3a6d 100%);
  color: white;
  padding: 60px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.enterprise-brand::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%);
}

.brand-content {
  text-align: center;
  position: relative;
  z-index: 2;
}

.national-logo {
  margin-bottom: 30px;
}

.logo-circle {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #d4af37 0%, #ffd700 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border: 3px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 25px rgba(212, 175, 55, 0.3);
}

.logo-circle .el-icon {
  color: #0c1e3e;
}

.enterprise-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 10px;
  background: linear-gradient(45deg, #d4af37, #ffd700);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.system-title {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  color: white;
}

.enterprise-subtitle {
  font-size: 16px;
  opacity: 0.8;
  margin-bottom: 40px;
  letter-spacing: 1px;
}

.enterprise-features {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 40px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  opacity: 0.9;
  justify-content: center;
}

.feature-icon {
  width: 24px;
  height: 24px;
  background: rgba(212, 175, 55, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-item .el-icon {
  color: #d4af37;
  font-size: 14px;
}

.project-info {
  margin-top: 40px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  border-left: 4px solid #d4af37;
}

.project-badge {
  display: inline-block;
  background: linear-gradient(135deg, #d4af37, #ffd700);
  color: #0c1e3e;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
}

.project-name {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.login-entries-section {
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: white;
}

.entries-header {
  text-align: center;
  margin-bottom: 40px;
}

.entries-header h3 {
  font-size: 24px;
  font-weight: 600;
  color: #0c1e3e;
  margin: 0 0 8px 0;
}

.entries-header p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.entries-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  justify-content: center;
}

.entry-card {
  background: white;
  border: 2px solid #f0f0f0;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.entry-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: transparent;
  transition: all 0.3s ease;
}

.entry-card:hover::before {
  background: inherit;
}

.entry-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
}

.admin-card:hover {
  border-color: #0c1e3e;
}

.admin-card:hover::before {
  background: #0c1e3e;
}

.dispatch-card:hover {
  border-color: #1a3a6d;
}

.dispatch-card:hover::before {
  background: #1a3a6d;
}

.fuel-card:hover {
  border-color: #d4af37;
}

.fuel-card:hover::before {
  background: #d4af37;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-icon {
  color: #666;
}

.entry-card:hover .card-icon {
  color: inherit;
}

.admin-card:hover .card-icon {
  color: #0c1e3e;
}

.dispatch-card:hover .card-icon {
  color: #1a3a6d;
}

.fuel-card:hover .card-icon {
  color: #d4af37;
}

.card-badge {
  background: #f5f5f5;
  color: #666;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.entry-card:hover .card-badge {
  background: currentColor;
  color: white;
}

.card-content h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #262626;
}

.card-content p {
  margin: 0;
  font-size: 14px;
  color: #8c8c8c;
  line-height: 1.5;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.enter-text {
  font-size: 14px;
  color: #8c8c8c;
  font-weight: 500;
}

.entry-card:hover .enter-text {
  color: inherit;
  font-weight: 600;
}

.entry-card:hover .card-footer .el-icon {
  color: inherit;
  transform: translateX(4px);
}

.enterprise-copyright {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.copyright-content {
  text-align: center;
}

.copyright-content p {
  margin: 4px 0;
  font-size: 12px;
  color: #8c8c8c;
}

.copyright-content p:first-child {
  font-weight: 500;
  color: #666;
}

/* 登录表单样式 */
:deep(.enterprise-dialog .el-dialog__header) {
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
  margin-right: 0;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa, #ffffff);
}

:deep(.enterprise-dialog .el-dialog__title) {
  font-size: 20px;
  font-weight: 600;
  color: #0c1e3e;
}

.login-form {
  padding: 30px 20px 20px;
}

.enterprise-login-btn {
  width: 100%;
  background: linear-gradient(135deg, #0c1e3e 0%, #1a3a6d 100%);
  border: none;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
}

.enterprise-login-btn:hover {
  background: linear-gradient(135deg, #1a3a6d 0%, #2a4a7d 100%);
  box-shadow: 0 4px 15px rgba(12, 30, 62, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-main {
    grid-template-columns: 1fr;
    width: 95%;
    margin: 20px;
  }
  
  .enterprise-brand {
    padding: 40px 20px;
  }
  
  .login-entries-section {
    padding: 40px 20px;
  }
  
  .enterprise-title {
    font-size: 24px;
  }
  
  .system-title {
    font-size: 28px;
  }
}
</style>
