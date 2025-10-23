<template>
  <el-dialog
    v-model="dialogVisible"
    title="新建调度任务"
    width="600px"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      label-position="left"
    >
      <el-form-item label="选择设备" prop="equipmentId">
        <el-select
          v-model="form.equipmentId"
          placeholder="请选择设备"
          style="width: 100%"
          @change="handleEquipmentChange"
          filterable
        >
          <el-option
            v-for="equipment in availableEquipment"
            :key="equipment.id"
            :label="`${equipment.name} (${equipment.model}) - ${getEquipmentStatusText(equipment.status)}`"
            :value="equipment.id"
            :disabled="equipment.status !== 'available'"
          >
            <div class="equipment-option">
              <span>{{ equipment.name }} ({{ equipment.model }})</span>
              <el-tag :type="getEquipmentStatusType(equipment.status)" size="small">
                {{ getEquipmentStatusText(equipment.status) }}
              </el-tag>
            </div>
          </el-option>
        </el-select>
        <div class="form-tip" v-if="form.equipmentId">
          当前选择: {{ selectedEquipment?.name }} - {{ selectedEquipment?.model }}
        </div>
      </el-form-item>

      <el-form-item label="选择操作员" prop="operatorId">
        <el-select
          v-model="form.operatorId"
          placeholder="请选择操作员"
          style="width: 100%"
          filterable
        >
          <el-option
            v-for="operator in availableOperators"
            :key="operator.id"
            :label="`${operator.profile.fullName} - ${operator.profile.position}`"
            :value="operator.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="计划时间" required>
        <div class="time-range">
          <el-form-item prop="planStart" style="margin-bottom: 0;">
            <el-date-picker
              v-model="form.planStart"
              type="datetime"
              placeholder="开始时间"
              style="width: 100%; margin-bottom: 8px;"
              :disabled-date="disabledStartDate"
              :shortcuts="dateShortcuts"
            />
          </el-form-item>
          <el-form-item prop="planEnd" style="margin-bottom: 0;">
            <el-date-picker
              v-model="form.planEnd"
              type="datetime"
              placeholder="结束时间"
              style="width: 100%;"
              :disabled-date="disabledEndDate"
              :shortcuts="dateShortcuts"
            />
          </el-form-item>
        </div>
        <div class="form-tip" v-if="form.planStart && form.planEnd">
          预计时长: {{ calculateDuration }} 小时
        </div>
      </el-form-item>

      <el-form-item label="任务地点" prop="location">
        <el-input
          v-model="form.location"
          placeholder="请输入任务地点"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="任务描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入任务详细描述"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <!-- 设备状态提示 -->
      <el-alert
        v-if="selectedEquipment && selectedEquipment.status !== 'available'"
        :title="`设备当前状态: ${getEquipmentStatusText(selectedEquipment.status)}`"
        :type="getEquipmentStatusType(selectedEquipment.status)"
        :closable="false"
        show-icon
      />
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose" :disabled="loading">取消</el-button>
        <el-button 
          type="primary" 
          :loading="loading" 
          @click="handleSubmit"
          :disabled="!isFormValid"
        >
          创建调度任务
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'ScheduleCreateDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue', 'success'],
  setup(props, { emit }) {
    const dialogVisible = ref(false)
    const loading = ref(false)
    const formRef = ref()
    const equipmentList = ref([])
    const operatorList = ref([])

    const form = reactive({
      equipmentId: '',
      operatorId: '',
      planStart: '',
      planEnd: '',
      location: '',
      description: ''
    })

    const rules = {
      equipmentId: [
        { required: true, message: '请选择设备', trigger: 'change' }
      ],
      operatorId: [
        { required: true, message: '请选择操作员', trigger: 'change' }
      ],
      planStart: [
        { required: true, message: '请选择开始时间', trigger: 'change' }
      ],
      planEnd: [
        { required: true, message: '请选择结束时间', trigger: 'change' }
      ],
      location: [
        { required: true, message: '请输入任务地点', trigger: 'blur' }
      ]
    }

    const dateShortcuts = [
      {
        text: '今天',
        value: new Date()
      },
      {
        text: '明天',
        value: (() => {
          const date = new Date()
          date.setTime(date.getTime() + 3600 * 1000 * 24)
          return date
        })()
      },
      {
        text: '一周后',
        value: (() => {
          const date = new Date()
          date.setTime(date.getTime() + 3600 * 1000 * 24 * 7)
          return date
        })()
      }
    ]

    // 计算属性
    const availableEquipment = computed(() => {
      return equipmentList.value.filter(eq => eq.status === 'available')
    })

    const availableOperators = computed(() => {
      return operatorList.value
    })

    const selectedEquipment = computed(() => {
      return equipmentList.value.find(eq => eq.id === form.equipmentId)
    })

    const calculateDuration = computed(() => {
      if (form.planStart && form.planEnd) {
        const diff = new Date(form.planEnd) - new Date(form.planStart)
        return (diff / (1000 * 60 * 60)).toFixed(1)
      }
      return 0
    })

    const isFormValid = computed(() => {
      return form.equipmentId && form.operatorId && form.planStart && form.planEnd && form.location
    })

    // 监听
    watch(() => props.modelValue, (val) => {
      dialogVisible.value = val
      if (val) {
        resetForm()
        loadEquipmentList()
        loadOperatorList()
      }
    })

    watch(dialogVisible, (val) => {
      emit('update:modelValue', val)
    })

    // 方法
    const loadEquipmentList = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/equipment')
        const data = await response.json()
        if (data.success) {
          equipmentList.value = data.data
        }
      } catch (error) {
        console.error('加载设备列表失败:', error)
        ElMessage.error('加载设备列表失败')
      }
    }

    const loadOperatorList = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/operators')
        const data = await response.json()
        if (data.success) {
          operatorList.value = data.data
        } else {
          // 如果operators接口不存在，使用模拟数据
          operatorList.value = [
            {
              id: 1,
              username: 'operator1',
              profile: { fullName: '张三', position: '高级操作员' }
            },
            {
              id: 2, 
              username: 'operator2',
              profile: { fullName: '李四', position: '操作员' }
            }
          ]
        }
      } catch (error) {
        console.error('加载操作员列表失败，使用模拟数据:', error)
        // 使用模拟数据
        operatorList.value = [
          {
            id: 1,
            username: 'operator1',
            profile: { fullName: '张三', position: '高级操作员' }
          },
          {
            id: 2,
            username: 'operator2', 
            profile: { fullName: '李四', position: '操作员' }
          }
        ]
      }
    }

    const handleEquipmentChange = (equipmentId) => {
      const equipment = equipmentList.value.find(eq => eq.id === equipmentId)
      if (equipment && equipment.status !== 'available') {
        ElMessage.warning(`设备 "${equipment.name}" 当前状态为 ${getEquipmentStatusText(equipment.status)}，无法调度`)
      }
    }

    const getEquipmentStatusType = (status) => {
      const types = {
        available: 'success',
        in_use: 'warning',
        maintenance: 'danger',
        broken: 'info'
      }
      return types[status] || 'info'
    }

    const getEquipmentStatusText = (status) => {
      const texts = {
        available: '可用',
        in_use: '使用中', 
        maintenance: '维修中',
        broken: '故障'
      }
      return texts[status] || status
    }

    const disabledStartDate = (time) => {
      return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
    }

    const disabledEndDate = (time) => {
      if (form.planStart) {
        return time.getTime() <= new Date(form.planStart).getTime()
      }
      return time.getTime() < Date.now()
    }

    const resetForm = () => {
      if (formRef.value) {
        formRef.value.resetFields()
      }
      Object.assign(form, {
        equipmentId: '',
        operatorId: '', 
        planStart: '',
        planEnd: '',
        location: '',
        description: ''
      })
    }

    const handleClose = () => {
      if (!loading.value) {
        dialogVisible.value = false
      }
    }

    const handleSubmit = async () => {
      if (!formRef.value) return

      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        // 验证时间
        if (form.planStart && form.planEnd) {
          const startTime = new Date(form.planStart)
          const endTime = new Date(form.planEnd)
          
          if (startTime >= endTime) {
            ElMessage.error('结束时间必须晚于开始时间')
            return
          }

          // 验证是否在合理范围内（不超过30天）
          const maxDuration = 30 * 24 * 60 * 60 * 1000 // 30天
          if (endTime - startTime > maxDuration) {
            ElMessage.error('调度任务时长不能超过30天')
            return
          }
        }

        loading.value = true

        const submitData = {
          equipmentId: parseInt(form.equipmentId),
          operatorId: parseInt(form.operatorId),
          planStart: new Date(form.planStart).toISOString(),
          planEnd: new Date(form.planEnd).toISOString(),
          location: form.location,
          description: form.description
        }

        const response = await fetch('http://localhost:3000/api/dispatch/schedules', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(submitData)
        })

        const data = await response.json()
        
        if (data.success) {
          ElMessage.success('调度任务创建成功')
          emit('success')
          handleClose()
        } else {
          ElMessage.error(data.message || '创建失败')
        }
      } catch (error) {
        console.error('创建调度任务失败:', error)
        ElMessage.error('创建调度任务失败')
      } finally {
        loading.value = false
      }
    }

    return {
      dialogVisible,
      loading,
      formRef,
      form,
      rules,
      dateShortcuts,
      equipmentList: availableEquipment,
      operatorList: availableOperators,
      selectedEquipment,
      calculateDuration,
      isFormValid,
      handleEquipmentChange,
      getEquipmentStatusType,
      getEquipmentStatusText,
      disabledStartDate,
      disabledEndDate,
      handleClose,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.time-range {
  width: 100%;
}

.equipment-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
