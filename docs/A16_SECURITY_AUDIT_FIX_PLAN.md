# A16 安全审计模块分步修复计划

> **报告日期**: 2026-12-30  
> **修复目标**: 使 A16 模块（概览、操作日志、登录行为、API 审计、告警、黑名单、限流）达到生产可用状态  
> **优先级**: P0 (阻塞上线)

---

## 修复范围

| 模块 | 修复项 | Vue | React | Java | Go |
|------|--------|-----|-------|------|----|
| 概览 | 1.1 修复硬编码图表数据 | ✅ | ✅ | ✅ | ✅ |
| 操作日志 | 2.1 修复渲染缺陷<br>2.2 实现服务层<br>2.3 连接导出功能 | ✅ | ✅ | ✅ | ⚠️ |
| 登录行为 | 3.1 修复渲染缺陷<br>3.2 实现服务层<br>3.3 连接导出功能 | ✅ | ✅ | ✅ | ⚠️ |
| API 审计 | 4.1 修复渲染缺陷<br>4.2 实现服务层 | ✅ | ✅ | ✅ | ⚠️ |
| 告警 | 5.1 修复渲染缺陷<br>5.2 实现服务层 | ✅ | ✅ | ✅ | ⚠️ |
| IP 黑名单 | 6.1 实现添加/编辑功能<br>6.2 实现服务层<br>6.3 连接详情功能 | ✅ | ✅ | ✅ | ⚠️ |
| 限流 | 7.1 实现添加/编辑功能<br>7.2 实现服务层<br>7.3 连接详情功能 | ✅ | ✅ | ✅ | ⚠️ |

---

## Phase 1: 修复 React 渲染缺陷（预计 1 小时）

### 问题描述
React 版本中 6 个模块（操作日志、登录行为、API 审计、告警、IP 黑名单、限流）存在相同的渲染缺陷：
- 加载状态行后紧跟 `null`，导致条件渲染失效
- "暂无数据"状态无法正确显示

### 修复文件
1. `petshop-react/src/migrated/views/admin/admin-audit-operation-log/index.tsx`
2. `petshop-react/src/migrated/views/admin/admin-audit-login-log/index.tsx`
3. `petshop-react/src/migrated/views/admin/admin-audit-api-log/index.tsx`
4. `petshop-react/src/migrated/views/admin/admin-audit-alert/index.tsx`
5. `petshop-react/src/migrated/views/admin/admin-audit-ip-blacklist/index.tsx`
6. `petshop-react/src/migrated/views/admin/admin-audit-rate-limit/index.tsx`

### 修复方法
将以下代码：
```tsx
<TableRow>
  <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"X"}> 加载中... </TableCell>
</TableRow>
null
{(tableData.value)?.map((row) => (...
```

替换为：
```tsx
{loading.value ? (
  <TableRow>
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"X"}> 加载中... </TableCell>
  </TableRow>
) : (tableData.value ?? []).length === 0 ? (
  <TableRow>
    <TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"X"}> 暂无数据 </TableCell>
  </TableRow>
) : (
  (tableData.value ?? []).map((row) => (...
)}
```

### 验证步骤
1. 运行 `cd petshop-react && npm run dev`
2. 访问各模块页面
3. 确认加载状态和空数据状态正确显示

---

## Phase 2: 实现 Java 服务层（预计 2-3 天）

### 问题描述
所有 Java Service 实现都是占位代码，返回空列表/null，无实际数据库查询逻辑。

### 修复文件
1. `src/main/java/com/petshop/service/audit/impl/AuditOperationLogServiceImpl.java`
2. `src/main/java/com/petshop/service/audit/impl/AuditLoginLogServiceImpl.java`
3. `src/main/java/com/petshop/service/audit/impl/AuditApiLogServiceImpl.java`
4. `src/main/java/com/petshop/service/audit/impl/AuditSecurityAlertServiceImpl.java`
5. `src/main/java/com/petshop/service/audit/impl/AuditIpBlacklistServiceImpl.java`
6. `src/main/java/com/petshop/service/audit/impl/AuditRateLimitConfigServiceImpl.java`

### 实现要求

#### 2.1 操作日志服务 (`AuditOperationLogServiceImpl`)
```java
@Override
public List<AuditOperationLogDTO> pageQuery(AuditOperationLogQuery query) {
    return baseMapper.selectPage(query).getRecords();
}

@Override
public Long countQuery(AuditOperationLogQuery query) {
    return baseMapper.selectCount(query);
}

@Override
public AuditOperationLogStatsDTO getStats(AuditOperationLogQuery query) {
    // 实现统计逻辑
}

@Override
public List<AuditOperationLogDTO> exportList(AuditOperationLogQuery query) {
    return baseMapper.selectList(query);
}

@Override
public void logOperation(AuditOperationLog log) {
    // 实现日志记录
}
```

#### 2.2 登录日志服务 (`AuditLoginLogServiceImpl`)
```java
@Override
public List<AuditLoginLogDTO> pageQuery(AuditLoginLogQuery query) {
    return baseMapper.selectPage(query).getRecords();
}

@Override
public Long countQuery(AuditLoginLogQuery query) {
    return baseMapper.selectCount(query);
}

@Override
public AuditLoginLogStatsDTO getStats(AuditLoginLogQuery query) {
    // 实现统计逻辑
}

@Override
public List<AuditLoginLogDTO> exportList(AuditLoginLogQuery query) {
    return baseMapper.selectList(query);
}
```

#### 2.3 IP 黑名单服务 (`AuditIpBlacklistServiceImpl`)
```java
@Override
public List<AuditIpBlacklistDTO> pageQuery(AuditIpBlacklistQuery query) {
    return baseMapper.selectPage(query).getRecords();
}

@Override
public Long countQuery(AuditIpBlacklistQuery query) {
    return baseMapper.selectCount(query);
}

@Override
public void addToBlacklist(AuditIpBlacklist blacklist) {
    // 实现添加逻辑（验证IP格式、检查重复等）
}

@Override
public void removeFromBlacklist(Long id) {
    baseMapper.deleteById(id);
}

@Override
public boolean isBlacklisted(String ipAddress) {
    return baseMapper.selectByIpAddress(ipAddress) != null;
}

@Override
public void updateBlacklist(AuditIpBlacklist blacklist) {
    baseMapper.updateById(blacklist);
}

@Override
public void toggleBlacklist(Long id, Boolean enabled) {
    AuditIpBlacklist record = baseMapper.selectById(id);
    if (record != null) {
        record.setEnabled(enabled);
        baseMapper.updateById(record);
    }
}
```

#### 2.4 限流配置服务 (`AuditRateLimitConfigServiceImpl`)
```java
@Override
public List<AuditRateLimitConfigDTO> pageQuery(AuditRateLimitConfigQuery query) {
    return baseMapper.selectPage(query).getRecords();
}

@Override
public Long countQuery(AuditRateLimitConfigQuery query) {
    return baseMapper.selectCount(query);
}

@Override
public void createConfig(AuditRateLimitConfig config) {
    // 实现创建逻辑（验证规则名唯一性、API_PATTERN 格式等）
}

@Override
public void updateConfig(AuditRateLimitConfig config) {
    baseMapper.updateById(config);
}

@Override
public void deleteConfig(Long id) {
    baseMapper.deleteById(id);
}

@Override
public void toggleConfig(Long id, Boolean enabled) {
    AuditRateLimitConfig record = baseMapper.selectById(id);
    if (record != null) {
        record.setEnabled(enabled);
        baseMapper.updateById(record);
    }
}

@Override
public List<AuditRateLimitConfig> getEnabledConfigs() {
    return baseMapper.selectEnabledConfigs();
}
```

#### 2.5 告警服务 (`AuditSecurityAlertServiceImpl`)
```java
@Override
public List<AuditSecurityAlertDTO> pageQuery(AuditAlertQuery query) {
    return baseMapper.selectPage(query).getRecords();
}

@Override
public Long countQuery(AuditAlertQuery query) {
    return baseMapper.selectCount(query);
}

@Override
public AuditAlertStatsDTO getStats(AuditAlertQuery query) {
    // 实现统计逻辑
}

@Override
public void createAlert(AuditSecurityAlert alert) {
    // 实现告警创建逻辑
}

@Override
public void handleAlert(Long id, Integer handlerId, String handlerName, String handleResult) {
    AuditSecurityAlert record = baseMapper.selectById(id);
    if (record != null) {
        record.setHandleResult(handleResult);
        record.setHandlerId(handlerId);
        record.setHandlerName(handlerName);
        record.setHandledAt(new Date());
        record.setStatus("HANDLED");
        baseMapper.updateById(record);
    }
}

@Override
public void ignoreAlert(Long id) {
    AuditSecurityAlert record = baseMapper.selectById(id);
    if (record != null) {
        record.setStatus("IGNORED");
        baseMapper.updateById(record);
    }
}

@Override
public void sendNotification(AuditSecurityAlert alert) {
    // 实现通知发送逻辑
}
```

### 验证步骤
1. 运行 `mvn test -Dtest=Audit*ServiceImplTest` （如果已有测试）
2. 启动后端服务
3. 使用 `tests-api` 执行接口测试
4. 验证数据库表数据可正常查询

---

## Phase 3: 实现 Go 服务层（预计 2-3 天）

### 问题描述
Go 后端 service 层完全为空，handler 层仅返回占位响应。

### 修复文件
1. `petshop-go/internal/service/audit_service.go`
2. `petshop-go/internal/api/handler/audit_handler.go`

### 实现要求

#### 3.1 Service 层 (`audit_service.go`)
```go
package service

import (
	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/pkg/response"
)

type AuditService struct {
	opLogRepo    *repository.OperationLogRepository
	loginLogRepo *repository.LoginLogRepository
	apiLogRepo   *repository.ApiLogRepository
	alertRepo    *repository.SecurityAlertRepository
	blacklistRepo *repository.IpBlacklistRepository
	rateLimitRepo *repository.RateLimitRepository
}

func NewAuditService() *AuditService {
	return &AuditService{
		opLogRepo:    repository.NewOperationLogRepository(),
		loginLogRepo: repository.NewLoginLogRepository(),
		apiLogRepo:   repository.NewApiLogRepository(),
		alertRepo:    repository.NewSecurityAlertRepository(),
		blacklistRepo: repository.NewIpBlacklistRepository(),
		rateLimitRepo: repository.NewRateLimitRepository(),
	}
}

// Operation Log
func (s *AuditService) GetOperationLogPage(pageNum, pageSize int) (response.PageResponse, error) {
	return s.opLogRepo.GetPage(pageNum, pageSize)
}

func (s *AuditService) GetOperationLogStats() (map[string]interface{}, error) {
	// 实现统计逻辑
	return make(map[string]interface{}), nil
}

// Login Log
func (s *AuditService) GetLoginLogPage(pageNum, pageSize int) (response.PageResponse, error) {
	return s.loginLogRepo.GetPage(pageNum, pageSize)
}

// IP Blacklist
func (s *AuditService) AddToBlacklist(ip string, blockType, reason string) error {
	// 实现验证和添加逻辑
	return nil
}

func (s *AuditService) RemoveFromBlacklist(id int64) error {
	return s.blacklistRepo.Delete(id)
}

func (s *AuditService) ToggleBlacklist(id int64, enabled bool) error {
	return s.blacklistRepo.Toggle(id, enabled)
}

// Rate Limit
func (s *AuditService) CreateRateLimitConfig(config *model.RateLimitConfig) error {
	// 实现验证和创建逻辑
	return nil
}

func (s *AuditService) UpdateRateLimitConfig(config *model.RateLimitConfig) error {
	return s.rateLimitRepo.Update(config)
}

func (s *AuditService) DeleteRateLimitConfig(id int64) error {
	return s.rateLimitRepo.Delete(id)
}

func (s *AuditService) ToggleRateLimitConfig(id int64, enabled bool) error {
	return s.rateLimitRepo.Toggle(id, enabled)
}

// Security Alert
func (s *AuditService) HandleAlert(id int64, handlerID int, handlerName, handleResult string) error {
	return s.alertRepo.Handle(id, handlerID, handlerName, handleResult)
}

func (s *AuditService) IgnoreAlert(id int64) error {
	return s.alertRepo.Ignore(id)
}
```

#### 3.2 Handler 层 (`audit_handler.go`)
修改所有 handlers 以调用 service 层：
```go
func (h *AuditHandler) OperationLogPage(c *gin.Context) {
	pageNum := 1
	if v := h.queryInt(c, "pageNum"); v != nil {
		pageNum = *v
	}
	pageSize := 10
	if v := h.queryInt(c, "pageSize"); v != nil {
		pageSize = *v
	}

	pages, err := h.svc.GetOperationLogPage(pageNum, pageSize)
	if err != nil {
		response.Error(c, 500, err.Error())
		return
	}
	
	response.Success(c, "success", pages)
}

func (h *AuditHandler) IpBlacklistAdd(c *gin.Context) {
	var req struct {
		IpAddress  string `json:"ip_address"`
		BlockType  string `json:"block_type"`
		Reason     string `json:"reason"`
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, "无效的请求参数")
		return
	}

	if err := h.svc.AddToBlacklist(req.IpAddress, req.BlockType, req.Reason); err != nil {
		response.Error(c, 500, err.Error())
		return
	}
	
	response.Success(c, "添加成功", nil)
}

func (h *AuditHandler) RateLimitCreate(c *gin.Context) {
	var req model.RateLimitConfig
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, "无效的请求参数")
		return
	}

	if err := h.svc.CreateRateLimitConfig(&req); err != nil {
		response.Error(c, 500, err.Error())
		return
	}
	
	response.Success(c, "创建成功", nil)
}
```

### 验证步骤
1. 运行 `cd petshop-go && go test ./...`
2. 启动 Go 后端服务
3. 测试各接口功能

---

## Phase 4: 实现前端高级功能（预计 2-3 天）

### 4.1 IP 黑名单 - 添加/编辑功能

#### Vue (`petshop-vue/src/views/admin/admin-audit-ip-blacklist/index.vue`)
```vue
<template>
  <!-- 添加 Existing Dialogs -->
  
  <!-- 新增添加对话框 -->
  <Dialog :open="addDialogOpen" @update:open="addDialogOpen = $event">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>添加 IP 黑名单</DialogTitle>
      </DialogHeader>
      <div class="py-4 space-y-4">
        <div class="space-y-2">
          <Label>IP 地址</Label>
          <Input v-model="formData.ipAddress" placeholder="请输入 IP 地址" />
        </div>
        <div class="space-y-2">
          <Label>类型</Label>
          <Select v-model="formData.blockType">
            <SelectTrigger>
              <SelectValue placeholder="请选择类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="manual">手动添加</SelectItem>
              <SelectItem value="auto">自动封禁</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="space-y-2">
          <Label>原因</Label>
          <Input v-model="formData.blockReason" placeholder="请输入封禁原因" />
        </div>
        <div class="space-y-2">
          <Label>过期时间</Label>
          <Input type="datetime-local" v-model="formData.expireAt" />
        </div>
        <div class="space-y-2">
          <Label>状态</Label>
          <Switch v-model="formData.enabled" />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" @click="addDialogOpen = false">取消</Button>
        <Button @click="confirmAdd">确定</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <!-- 新增编辑对话框 -->
  <Dialog :open="editDialogOpen" @update:open="editDialogOpen = $event">
    <!-- 类似添加对话框，但带默认值 -->
  </Dialog>
</template>

<script setup lang="ts">
const addDialogOpen = ref(false)
const editDialogOpen = ref(false)
const formData = ref({
  ipAddress: '',
  blockType: 'manual',
  blockReason: '',
  expireAt: '',
  enabled: true,
})

const handleAdd = () => {
  addDialogOpen.value = true
}

const handleEdit = (row: any) => {
  formData.value = { ...row }
  editDialogOpen.value = true
}

const confirmAdd = async () => {
  try {
    await addToIpBlacklist(formData.value)
    toast.success('添加成功')
    addDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('添加失败')
  }
}

const confirmEdit = async () => {
  try {
    await updateIpBlacklist(formData.value.id, formData.value)
    toast.success('更新成功')
    editDialogOpen.value = false
    handleQuery()
  } catch (error) {
    toast.error('更新失败')
  }
}
</script>
```

#### React (`petshop-react/src/migrated/views/admin/admin-audit-ip-blacklist/index.tsx`)
```tsx
// 添加对话框状态
const [addDialogOpen, setAddDialogOpen] = useState(false)
const [editDialogOpen, setEditDialogOpen] = useState(false)
const [formData, setFormData] = useState({
  ipAddress: '',
  blockType: 'manual',
  blockReason: '',
  expireAt: '',
  enabled: true,
})

// handleAdd 函数
const handleAdd = () => {
  setFormData({
    ipAddress: '',
    blockType: 'manual',
    blockReason: '',
    expireAt: '',
    enabled: true,
  })
  setAddDialogOpen(true)
}

// handleEdit 函数
const handleEdit = (row: any) => {
  setFormData({ ...row })
  setEditDialogOpen(true)
}

// confirmAdd 函数
const confirmAdd = async () => {
  try {
    await addToIpBlacklist(formData)
    toast.success('添加成功')
    setAddDialogOpen(false)
    handleQuery()
  } catch (error) {
    toast.error('添加失败')
  }
}

// confirmEdit 函数
const confirmEdit = async () => {
  try {
    await updateIpBlacklist(formData.id, formData)
    toast.success('更新成功')
    setEditDialogOpen(false)
    handleQuery()
  } catch (error) {
    toast.error('更新失败')
  }
}
```

### 4.2 限流配置 - 添加/编辑功能

实现方式与 IP 黑名单相同，参考上述代码结构。

### 4.3 实现 `handleDetail()` 功能

#### Vue (`admin-audit-ip-blacklist/index.vue`)
```vue
<script setup lang="ts">
const detailDialogOpen = ref(false)
const currentDetail = ref<any>(null)

const handleDetail = async (row: any) => {
  try {
    const res = await getIpBlacklistDetail(row.id)
    currentDetail.value = res.data
    detailDialogOpen.value = true
  } catch (error) {
    toast.error('获取详情失败')
  }
}
</script>

<template>
  <Dialog :open="detailDialogOpen" @update:open="detailDialogOpen = $event">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>黑名单详情</DialogTitle>
      </DialogHeader>
      <div class="py-4 space-y-2">
        <p><strong>ID:</strong> {{ currentDetail?.id }}</p>
        <p><strong>IP 地址:</strong> {{ currentDetail?.ipAddress }}</p>
        <p><strong>类型:</strong> {{ currentDetail?.blockType }}</p>
        <p><strong>原因:</strong> {{ currentDetail?.blockReason }}</p>
        <p><strong>状态:</strong> {{ currentDetail?.enabled ? '启用' : '禁用' }}</p>
        <p><strong>过期时间:</strong> {{ currentDetail?.expireAt }}</p>
        <p><strong>命中次数:</strong> {{ currentDetail?.hitCount }}</p>
        <p><strong>创建时间:</strong> {{ currentDetail?.createdAt }}</p>
      </div>
      <DialogFooter>
        <Button variant="outline" @click="detailDialogOpen = false">关闭</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
```

#### React (`admin-audit-ip-blacklist/index.tsx`)
```tsx
const [detailDialogOpen, setDetailDialogOpen] = useState(false)
const [currentDetail, setCurrentDetail] = useState<any>(null)

const handleDetail = async (row: any) => {
  try {
    const res = await getIpBlacklistDetail(row.id)
    setCurrentDetail(res.data)
    setDetailDialogOpen(true)
  } catch (error) {
    toast.error('获取详情失败')
  }
}
```

### 4.4 连接导出功能

#### Vue (`admin-audit-operation-log/index.vue`)
```vue
<script setup lang="ts">
const handleExport = async () => {
  try {
    const res = await exportOperationLog({
      ...queryParams,
      export: true,
    })
    
    // 下载文件
    const blob = new Blob([res], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `operation_log_${new Date().toISOString()}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}
</script>

<template>
  <Button variant="outline" @click="handleExport">
    <Download class="w-4 h-4 mr-2" />
    导出
  </Button>
</template>
```

#### React (`admin-audit-operation-log/index.tsx`)
```tsx
const handleExport = async () => {
  try {
    const res = await exportOperationLog({
      ...queryParams,
      export: true,
    })
    
    const blob = new Blob([res], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `operation_log_${new Date().toISOString()}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}
```

---

## 验证和测试

### 1. 单元测试
```bash
# Java
cd /home/user/codebuddy/petshop
mvn test -Dtest=Audit*ServiceImplTest

# Go
cd /home/user/codebuddy/petshop/petshop-go
go test ./...
```

### 2. 接口测试
```bash
cd /home/user/codebuddy/petshop/tests-api
python -m pytest tests/audit/ -v
```

### 3. 端到端测试
1. 启动 Java 后端: `mvn spring-boot:run`
2. 启动 Go 后端: `cd petshop-go && go run cmd/server/main.go`
3. 启动前端: `cd petshop-react && npm run dev`
4. 访问各模块页面，验证功能
5. 测试 CRUD 操作
6. 测试导出功能

### 4. 回归测试
1. 确认 Vue 版本功能不受影响
2. 确认其他模块不受影响
3. 确认性能无明显下降

---

## 风险和注意事项

1. **数据库兼容性**: 确保新增的查询方法与现有表结构兼容
2. **性能优化**: 对大数据量的分页查询考虑添加索引
3. **安全性**: 实现输入验证，防止 SQL 注入和 XSS
4. **错误处理**: 统一错误处理和提示
5. **并发控制**: 对于更新操作，考虑使用乐观锁

---

## 完成标准

- [ ] Phase 1: React 渲染缺陷修复完成，6 个模块验证通过
- [ ] Phase 2: Java 服务层实现完成，单元测试覆盖 ≥ 80%
- [ ] Phase 3: Go 服务层实现完成，所有接口返回真实数据
- [ ] Phase 4: 前端高级功能完整，添加/编辑/详情/导出全部可用
- [ ] 端到端测试全部通过
- [ ] 文档更新（API 文档、用户手册）
- [ ] 生产部署准备就绪