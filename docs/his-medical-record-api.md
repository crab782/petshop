# HIS 病历管理模块 API 接口文档

## 概述

本模块提供商家端 HIS（医院信息系统）病历管理的完整 RESTful API 接口，支持病历的创建、编辑、归档、检索、打印和同步等功能。

## 基础信息

- **基础路径**: `/api/merchant/his/medical-records`
- **认证方式**: JWT Token（通过 `Authorization: Bearer <token>` 头部传递）
- **数据格式**: JSON
- **字符编码**: UTF-8

## 数据模型

### 主要实体

1. **HisMedicalRecord（病历）**
   - 病历基本信息，包括宠物信息、诊断信息、治疗方案等

2. **HisMedicalRecordDetail（病历明细）**
   - 病历详细项目，包括检查项目、治疗项目、药品、医用材料等

3. **HisPrescription（处方）**
   - 处方信息，包括药品处方、检查处方、治疗处方

4. **HisDiagnosisResult（诊断结果）**
   - 诊断信息，包括初诊、确诊、鉴别诊断

5. **HisConsultationRecord（接诊记录）**
   - 接诊过程记录

6. **HisExaminationApplication/Result（检查申请/结果）**
   - 检查项目申请和结果

## API 接口列表

### 1. 创建病历

**接口**: `POST /api/merchant/his/medical-records`

**权限**: 商家用户

**请求体**:
```json
{
  "petId": 1,
  "doctorId": 1,
  "department": "内科",
  "recordType": "initial",
  "urgencyLevel": "normal",
  "chiefComplaint": "宠物食欲不振",
  "presentIllness": "近两天食欲明显下降，精神萎靡",
  "pastHistory": "无重大疾病史",
  "physicalExamination": "体温 39.5°C，心率加快",
  "preliminaryDiagnosis": "急性胃肠炎",
  "diagnosisCode": "K52.9",
  "treatmentPlan": "抗炎治疗，补液",
  "medicalAdvice": "禁食 24 小时，保持饮水"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 1,
    "recordNumber": "MR12026042612345678",
    "petId": 1,
    "petName": "小白",
    "status": "in_progress",
    "createdAt": "2026-04-26T10:30:00"
  }
}
```

---

### 2. 编辑病历

**接口**: `PUT /api/merchant/his/medical-records/{id}`

**路径参数**:
- `id`: 病历 ID

**请求体**:
```json
{
  "confirmedDiagnosis": "确诊为急性胃肠炎",
  "treatmentPlan": "静脉注射抗生素，口服益生菌",
  "status": "completed"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "更新成功",
  "data": {
    "id": 1,
    "recordNumber": "MR12026042612345678",
    "status": "completed",
    "confirmedDiagnosis": "确诊为急性胃肠炎"
  }
}
```

---

### 3. 归档病历

**接口**: `PUT /api/merchant/his/medical-records/{id}/archive`

**路径参数**:
- `id`: 病历 ID

**说明**: 只能归档状态为 `completed` 的病历

**响应示例**:
```json
{
  "code": 200,
  "message": "归档成功"
}
```

---

### 4. 检索病历

**接口**: `GET /api/merchant/his/medical-records`

**查询参数**:
- `keyword`: 关键字搜索（病历编号、宠物名称等）
- `petName`: 宠物名称
- `ownerName`: 主人姓名
- `diagnosis`: 诊断结果
- `startTime`: 开始时间（yyyy-MM-dd）
- `endTime`: 结束时间（yyyy-MM-dd）
- `status`: 病历状态（draft, in_progress, completed, archived）
- `pageNum`: 页码（默认 1）
- `pageSize`: 每页数量（默认 10）

**响应示例**:
```json
{
  "code": 200,
  "message": "查询成功",
  "data": [
    {
      "id": 1,
      "recordNumber": "MR12026042612345678",
      "petName": "小白",
      "preliminaryDiagnosis": "急性胃肠炎",
      "status": "completed",
      "createdAt": "2026-04-26T10:30:00"
    }
  ],
  "total": 1,
  "pageNum": 1,
  "pageSize": 10
}
```

---

### 5. 打印病历

**接口**: `POST /api/merchant/his/medical-records/{id}/print`

**路径参数**:
- `id`: 病历 ID

**请求体** (可选):
```json
{
  "printFormat": "pdf",
  "includePrescription": true,
  "includeExamination": true,
  "includeDiagnosis": true,
  "includeAttachments": false,
  "paperSize": "A4",
  "orientation": "portrait",
  "copies": 1
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "打印准备成功",
  "data": {
    "medicalRecord": {...},
    "prescriptions": [...],
    "prescriptionItems": [...],
    "diagnosisResults": [...],
    "examinationApplications": [...],
    "examinationResults": [...],
    "medicalRecordDetails": [...],
    "printFormat": "pdf",
    "paperSize": "A4",
    "printTime": "2026-04-26 14:30:00",
    "copies": 1
  }
}
```

---

### 6. 同步病历至用户端

**接口**: `POST /api/merchant/his/medical-records/{id}/sync-to-user`

**路径参数**:
- `id`: 病历 ID

**请求体** (可选):
```json
{
  "syncType": "full",
  "includePrescription": true,
  "includeExamination": true,
  "includeDiagnosis": true,
  "syncDescription": "同步病历至用户端"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "同步成功"
}
```

---

### 7. 获取病历明细

**接口**: `GET /api/merchant/his/medical-records/{id}/details`

**路径参数**:
- `id`: 病历 ID

**响应示例**:
```json
{
  "code": 200,
  "message": "查询成功",
  "data": [
    {
      "id": 1,
      "medicalRecordId": 1,
      "detailType": "examination",
      "itemName": "血常规检查",
      "quantity": 1,
      "unitPrice": 50.00,
      "totalPrice": 50.00,
      "executeStatus": "completed",
      "executeResult": "白细胞偏高"
    }
  ]
}
```

---

### 8. 添加病历明细

**接口**: `POST /api/merchant/his/medical-records/{id}/details`

**路径参数**:
- `id`: 病历 ID

**请求体**:
```json
{
  "detailType": "examination",
  "itemId": 1,
  "itemName": "血常规检查",
  "specification": "全血细胞计数",
  "unit": "次",
  "quantity": 1,
  "unitPrice": 50.00,
  "description": "检查炎症指标"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "添加成功",
  "data": {
    "id": 1,
    "medicalRecordId": 1,
    "detailType": "examination",
    "itemName": "血常规检查",
    "executeStatus": "pending"
  }
}
```

---

### 9. 更新病历明细

**接口**: `PUT /api/merchant/his/medical-records/details/{detailId}`

**路径参数**:
- `detailId`: 病历明细 ID

**请求体**:
```json
{
  "executeStatus": "completed",
  "executeResult": "检查结果正常",
  "executeTime": "2026-04-26T11:00:00"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "更新成功",
  "data": {
    "id": 1,
    "executeStatus": "completed",
    "executeResult": "检查结果正常"
  }
}
```

---

### 10. 删除病历明细

**接口**: `DELETE /api/merchant/his/medical-records/details/{detailId}`

**路径参数**:
- `detailId`: 病历明细 ID

**响应示例**:
```json
{
  "code": 200,
  "message": "删除成功"
}
```

---

## 状态说明

### 病历状态 (status)

- `draft`: 草稿
- `in_progress`: 进行中
- `completed`: 已完成
- `archived`: 已归档

### 病历类型 (recordType)

- `initial`: 初诊
- `return`: 复诊

### 紧急程度 (urgencyLevel)

- `normal`: 普通
- `urgent`: 紧急
- `critical`: 危重

### 明细类型 (detailType)

- `examination`: 检查项目
- `treatment`: 治疗项目
- `medicine`: 药品
- `material`: 医用材料

### 执行状态 (executeStatus)

- `pending`: 待执行
- `in_progress`: 执行中
- `completed`: 已完成
- `cancelled`: 已取消

## 权限控制

1. **创建权限**: 只有商家用户（医生）可以创建病历
2. **修改权限**: 只有创建者或拥有写权限的用户可以修改病历
3. **读取权限**: 只有创建者、拥有读权限的用户或相关宠物主人可以查看病历
4. **归档权限**: 只有已完成病历可以归档
5. **删除权限**: 只能删除未归档的病历，已归档病历不可删除

## 数据安全

1. **敏感数据保护**: 病历数据包含宠物和主人的敏感信息，所有 API 都需要认证
2. **权限验证**: 每次访问病历都会验证用户权限
3. **操作日志**: 所有创建、修改、删除操作都会记录操作人和时间
4. **数据加密**: 建议在生产环境对敏感数据进行加密存储
5. **访问控制**: 支持细粒度的权限控制（读/写/管理）

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 401 | 未认证或认证失败 |
| 403 | 无权限访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 业务规则

1. **病历编号生成**: 病历编号格式为 `MR + 商家 ID + 日期 (yyyyMMdd) + 8 位随机字符`
2. **病历修改限制**: 已归档病历不能修改或删除
3. **归档规则**: 只有状态为 `completed` 的病历才能归档
4. **病历同步**: 同步病历时会创建新的病历记录，保持原始病历不变
5. **明细管理**: 病历明细支持批量添加，支持执行状态跟踪

## 示例代码

### Java 调用示例

```java
// 创建病历
HisMedicalRecordCreateRequest request = new HisMedicalRecordCreateRequest();
request.setPetId(1L);
request.setDoctorId(1L);
request.setDepartment("内科");
request.setRecordType("initial");
request.setChiefComplaint("食欲不振");

ResponseEntity<ApiResponse<HisMedicalRecord>> response = restTemplate.postForEntity(
    "http://localhost:8080/api/merchant/his/medical-records",
    request,
    ApiResponse.class
);
```

### Vue 调用示例

```javascript
// 创建病历
async createMedicalRecord(data) {
  return request({
    url: '/api/merchant/his/medical-records',
    method: 'post',
    data
  })
}

// 获取病历列表
async getMedicalRecords(params) {
  return request({
    url: '/api/merchant/his/medical-records',
    method: 'get',
    params
  })
}

// 打印病历
async printMedicalRecord(id, printData) {
  return request({
    url: `/api/merchant/his/medical-records/${id}/print`,
    method: 'post',
    data: printData
  })
}
```

## 更新日志

- **2026-04-26**: 初始版本，支持病历 CRUD、归档、打印、同步等功能
