<template>
  <div class="dashboard">
    <h1>仪表板</h1>
    <p>欢迎使用施工设备管理系统</p>
    <el-button type="primary" @click="$router.push('/dispatch')">
      进入调度管理
    </el-button>
  </div>
</template>

<script setup>
</script>

<style scoped>
.dashboard {
  padding: 20px;
}
</style>
