# 商家端 HIS 检查检验管理模块 API 接口说明

## 概述

本模块提供商家端（医院/诊所）检查检验管理的完整功能，包括检查项目管理、检查申请、检查结果录入、检查报告生成等。

### 技术栈
- **后端框架**: Spring Boot 3.2.0
- **ORM**: MyBatis-Plus 3.5.5
- **API 文档**: SpringDoc OpenAPI (Swagger)
- **Java 版本**: 17

### 基础路径
```
/api/merchant/his
```

---

## API 接口列表

### 1. 检查项目管理

#### 1.1 获取检查项目列表

**接口**: `GET /api/merchant/his/examination-items`

**描述**: 支持按类型、分类、关键字搜索检查项目

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 | 示例 |
|--------|------|------|------|------|
| itemType | String | 否 | 项目类型（BLOOD_TEST, URINE_TEST, X_RAY, ULTRASOUND 等） | BLOOD_TEST |
| category | String | 否 | 项目分类 | 常规检查 |
| keyword | String | 否 | 搜索关键字 | 血常规 |
| pageNum | Integer | 否 | 页码，默认 1 | 1 |
| pageSize | Integer | 否 | 每页大小，默认 10 | 10 |

**响应示例**:
```json
{
  "items": [
    {
      "id": 1,
      "itemCode": "BT001",
      "itemName": "血常规",
      "itemType": "BLOOD_TEST",
      "category": "常规检查",
      "referencePrice": 50.00,
      "unit": "次",
      "referenceRange": "各项指标在正常范围内",
      "specimenType": "BLOOD",
      "examinationDuration": 15,
      "requireFasting": false,
      "status": 1,
      "sort": 1
    }
  ],
  "total": 23,
  "pageNum": 1,
  "pageSize": 10,
  "pages": 3
}
```

---

#### 1.2 根据类型获取检查项目

**接口**: `GET /api/merchant/his/examination-items/by-type`

**描述**: 获取指定类型的所有启用检查项目

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| itemType | String | 是 | 项目类型 |

**响应示例**:
```json
[
  {
    "id": 1,
    "itemCode": "BT001",
    "itemName": "血常规",
    "itemType": "BLOOD_TEST",
    "referencePrice": 50.00
  }
]
```

---

#### 1.3 获取检查项目详情

**接口**: `GET /api/merchant/his/examination-items/{id}`

**描述**: 获取指定检查项目的详细信息

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 项目 ID |

---

### 2. 检查申请管理

#### 2.1 创建检查申请

**接口**: `POST /api/merchant/his/examination-applications`

**描述**: 为患者创建检查检验申请单

**请求体**:
```json
{
  "visitId": 1,
  "petId": 1,
  "clinicalDiagnosis": "发热、呕吐",
  "clinicalSymptoms": "精神萎靡，食欲不佳",
  "applicationType": "ROUTINE",
  "priority": "NORMAL",
  "examinationNotes": "请优先处理",
  "items": [
    {
      "examinationItemId": 1,
      "quantity": 1,
      "examinationRequirement": "空腹",
      "executionDepartmentId": 1
    },
    {
      "examinationItemId": 6,
      "quantity": 1,
      "examinationRequirement": "",
      "executionDepartmentId": 1
    }
  ]
}
```

**响应示例**:
```json
{
  "id": 1,
  "applicationNo": "EA12026042601A1B2C3D4",
  "merchantId": 1,
  "visitId": 1,
  "petId": 1,
  "petName": "小白",
  "petType": "DOG",
  "clinicalDiagnosis": "发热、呕吐",
  "applicationType": "ROUTINE",
  "applicationStatus": "PENDING",
  "priority": "NORMAL",
  "totalAmount": 80.00,
  "paymentStatus": "UNPAID",
  "createdAt": "2026-04-26T10:00:00"
}
```

---

#### 2.2 获取检查申请详情

**接口**: `GET /api/merchant/his/examination-applications/{id}`

**描述**: 获取指定检查申请的详细信息

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 申请 ID |

---

#### 2.3 根据申请单号获取申请

**接口**: `GET /api/merchant/his/examination-applications/by-no/{applicationNo}`

**描述**: 根据申请单号获取检查申请详情

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| applicationNo | String | 是 | 申请单号 |

---

#### 2.4 获取申请项目列表

**接口**: `GET /api/merchant/his/examination-applications/{id}/items`

**描述**: 获取检查申请的所有项目明细

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 申请 ID |

**响应示例**:
```json
[
  {
    "id": 1,
    "applicationId": 1,
    "examinationItemId": 1,
    "itemCode": "BT001",
    "itemName": "血常规",
    "itemType": "BLOOD_TEST",
    "price": 50.00,
    "quantity": 1,
    "subtotal": 50.00,
    "executionStatus": "PENDING"
  }
]
```

---

#### 2.5 取消检查申请

**接口**: `POST /api/merchant/his/examination-applications/{id}/cancel`

**描述**: 取消未完成的检查申请

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 申请 ID |

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| reason | String | 否 | 取消原因 |

**响应示例**:
```json
{
  "success": true,
  "message": "取消成功"
}
```

---

#### 2.6 获取待检查申请列表

**接口**: `GET /api/merchant/his/examination-applications/pending`

**描述**: 获取所有待处理的检查申请，按优先级排序

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| merchantId | Long | 是 | 商家 ID |

**响应示例**:
```json
[
  {
    "id": 1,
    "applicationNo": "EA12026042601A1B2C3D4",
    "petName": "小白",
    "applicationStatus": "PENDING",
    "priority": "URGENT",
    "createdAt": "2026-04-26T10:00:00"
  }
]
```

---

### 3. 检查结果管理

#### 3.1 录入检查结果

**接口**: `PUT /api/merchant/his/examination-results/{applicationId}`

**描述**: 为检查申请录入检查结果

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| applicationId | Long | 是 | 申请 ID |

**请求体**:
```json
{
  "resultData": "{\"indicators\":[{\"name\":\"白细胞\",\"code\":\"WBC\",\"value\":\"6.5\",\"unit\":\"10^9/L\",\"referenceRange\":\"4-10\",\"flag\":\"NORMAL\"},{\"name\":\"红细胞\",\"code\":\"RBC\",\"value\":\"5.2\",\"unit\":\"10^12/L\",\"referenceRange\":\"4.5-5.5\",\"flag\":\"NORMAL\"}]}",
  "resultDescription": "血常规各项指标正常",
  "resultConclusion": "未见明显异常",
  "suggestions": "保持健康饮食，定期体检",
  "isCritical": false,
  "criticalValueNote": ""
}
```

**响应示例**:
```json
{
  "success": true,
  "resultId": 1,
  "message": "结果录入成功"
}
```

---

#### 3.2 获取检查结果

**接口**: `GET /api/merchant/his/examination-results/{applicationId}`

**描述**: 获取检查申请的所有结果

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| applicationId | Long | 是 | 申请 ID |

**响应示例**:
```json
[
  {
    "id": 1,
    "applicationId": 1,
    "examinationItemId": 1,
    "itemName": "血常规",
    "itemType": "BLOOD_TEST",
    "resultData": "{\"indicators\":[...]}",
    "resultConclusion": "未见明显异常",
    "resultStatus": "NORMAL",
    "reviewStatus": "PENDING"
  }
]
```

---

#### 3.3 审核检查结果

**接口**: `POST /api/merchant/his/examination-results/{id}/review`

**描述**: 审核医生审核检查结果

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 结果 ID |

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| approved | Boolean | 是 | 是否通过 |
| opinion | String | 否 | 审核意见 |

**响应示例**:
```json
{
  "success": true,
  "message": "审核成功"
}
```

---

#### 3.4 获取待审核结果列表

**接口**: `GET /api/merchant/his/examination-results/pending-review`

**描述**: 获取所有待审核的检查结果

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| merchantId | Long | 是 | 商家 ID |

---

### 4. 检查报告管理

#### 4.1 生成检查报告

**接口**: `POST /api/merchant/his/examination-reports/{applicationId}/generate`

**描述**: 根据检查结果生成标准化报告

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| applicationId | Long | 是 | 申请 ID |

**请求体**:
```json
{
  "reportDoctorId": 1,
  "reportDoctorName": "张医生",
  "reviewerId": 2,
  "reviewerName": "李主任",
  "suggestions": "建议定期复查，注意饮食调理"
}
```

**响应示例**:
```json
{
  "success": true,
  "reportId": 1,
  "message": "报告生成成功"
}
```

---

#### 4.2 获取检查报告

**接口**: `GET /api/merchant/his/examination-reports/{id}`

**描述**: 获取指定检查报告的详细信息

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 报告 ID |

**响应示例**:
```json
{
  "id": 1,
  "reportNo": "ER12026042601E2F3G4H5",
  "applicationNo": "EA12026042601A1B2C3D4",
  "merchantName": "宠物医院",
  "petName": "小白",
  "petType": "DOG",
  "itemName": "血常规",
  "resultData": "{\"indicators\":[...]}",
  "resultConclusion": "未见明显异常",
  "suggestions": "建议定期复查",
  "reportStatus": "FINAL",
  "reportTime": "2026-04-26T11:00:00"
}
```

---

#### 4.3 根据报告编号获取报告

**接口**: `GET /api/merchant/his/examination-reports/by-no/{reportNo}`

**描述**: 根据报告编号获取检查报告详情

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| reportNo | String | 是 | 报告编号 |

---

#### 4.4 获取申请对应的报告

**接口**: `GET /api/merchant/his/examination-applications/{id}/report`

**描述**: 获取检查申请生成的报告

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 申请 ID |

---

#### 4.5 获取患者报告列表

**接口**: `GET /api/merchant/his/examination-reports/by-pet`

**描述**: 获取指定宠物的所有检查报告

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| petId | Long | 是 | 宠物 ID |
| merchantId | Long | 是 | 商家 ID |

---

#### 4.6 标记报告已打印

**接口**: `POST /api/merchant/his/examination-reports/{id}/print`

**描述**: 标记检查报告已打印

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 报告 ID |

**响应示例**:
```json
{
  "success": true,
  "message": "标记成功"
}
```

---

#### 4.7 标记报告已发送

**接口**: `POST /api/merchant/his/examination-reports/{id}/send`

**描述**: 标记检查报告已发送给客户

**路径参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 报告 ID |

---

### 5. 统计查询

#### 5.1 统计申请数量

**接口**: `GET /api/merchant/his/statistics/applications`

**描述**: 按条件统计检查申请数量

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| merchantId | Long | 是 | 商家 ID |
| status | String | 否 | 申请状态 |
| startDate | String | 否 | 开始日期 (yyyy-MM-dd) |
| endDate | String | 否 | 结束日期 (yyyy-MM-dd) |

**响应示例**:
```json
100
```

---

#### 5.2 统计危急值数量

**接口**: `GET /api/merchant/his/statistics/critical-values`

**描述**: 统计指定日期范围内的危急值数量

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| startDate | String | 否 | 开始日期 (yyyy-MM-dd) |
| endDate | String | 否 | 结束日期 (yyyy-MM-dd) |

**响应示例**:
```json
5
```

---

## 检查类型说明

### 项目类型 (itemType)

| 类型编码 | 类型名称 | 说明 |
|----------|----------|------|
| BLOOD_TEST | 血常规 | 血液常规检查 |
| URINE_TEST | 尿常规 | 尿液常规检查 |
| X_RAY | X 光 | X 光影像学检查 |
| ULTRASOUND | B 超 | 超声波检查 |
| BIOCHEMISTRY | 生化检查 | 血液生化检查 |
| IMMUNOLOGY | 免疫学 | 免疫学检查 |
| MICROBIOLOGY | 微生物学 | 微生物学检查 |
| OTHER | 其他 | 其他检查类型 |

### 申请状态 (applicationStatus)

| 状态编码 | 状态名称 | 说明 |
|----------|----------|------|
| PENDING | 待检查 | 申请已提交，等待检查 |
| IN_PROGRESS | 检查中 | 正在进行检查 |
| COMPLETED | 已完成 | 检查已完成 |
| CANCELLED | 已取消 | 申请已取消 |

### 检查结果状态 (resultStatus)

| 状态编码 | 状态名称 | 说明 |
|----------|----------|------|
| NORMAL | 正常 | 检查结果在正常范围内 |
| ABNORMAL | 异常 | 检查结果异常 |
| CRITICAL | 危急 | 检查结果为危急值 |

### 报告状态 (reportStatus)

| 状态编码 | 状态名称 | 说明 |
|----------|----------|------|
| DRAFT | 草稿 | 报告草稿 |
| PRELIMINARY | 初步报告 | 初步报告 |
| FINAL | 正式报告 | 正式报告 |
| CANCELLED | 已取消 | 报告已取消 |

---

## 标准化报告格式

### 检查结果数据结构 (resultData)

```json
{
  "indicators": [
    {
      "name": "白细胞",
      "code": "WBC",
      "value": "6.5",
      "unit": "10^9/L",
      "referenceRange": "4-10",
      "flag": "NORMAL",
      "sort": 1
    },
    {
      "name": "红细胞",
      "code": "RBC",
      "value": "5.2",
      "unit": "10^12/L",
      "referenceRange": "4.5-5.5",
      "flag": "NORMAL",
      "sort": 2
    }
  ]
}
```

### 指标说明

| 字段名 | 类型 | 说明 |
|--------|------|------|
| name | String | 指标名称 |
| code | String | 指标编码 |
| value | String | 结果值 |
| unit | String | 单位 |
| referenceRange | String | 参考范围 |
| flag | String | 结果标志：LOW(偏低), NORMAL(正常), HIGH(偏高), CRITICAL(危急) |
| sort | Integer | 排序 |

---

## 数据库表结构

### 主要数据表

1. **his_examination_item** - 检查检验项目表
2. **his_examination_application** - 检查检验申请单表
3. **his_examination_application_item** - 检查检验申请单项目明细表
4. **his_examination_result** - 检查检验结果表
5. **his_examination_report** - 检查检验报告表

详细表结构请参考数据库迁移脚本：`V2026.04.26.001__create_his_examination_tables.sql`

---

## 注意事项

1. **权限控制**: 所有接口需要商家端登录认证
2. **数据隔离**: 商家只能访问本机构的数据
3. **编号规则**: 
   - 申请单号：EA + 商家 ID + 日期 + 随机码
   - 报告编号：ER + 商家 ID + 日期 + 随机码
4. **状态流转**: 遵循规定的状态流转顺序
5. **危急值处理**: 危急值需要立即通知医生并采取相应措施
6. **报告审核**: 正式报告必须经过审核医生审核

---

## 开发文件清单

### 实体类 (Entity)
- `HisExaminationItem.java` - 检查项目实体
- `HisExaminationApplication.java` - 检查申请实体
- `HisExaminationApplicationItem.java` - 申请项目明细实体
- `HisExaminationResult.java` - 检查结果实体
- `HisExaminationReport.java` - 检查报告实体

### DTO 类
- `HisExaminationApplicationDTO.java` - 检查申请 DTO
- `HisExaminationResultDTO.java` - 检查结果 DTO
- `HisExaminationReportGenerateDTO.java` - 报告生成 DTO
- `HisExaminationIndicatorDTO.java` - 检查指标 DTO

### Mapper 接口
- `HisExaminationItemMapper.java`
- `HisExaminationApplicationMapper.java`
- `HisExaminationApplicationItemMapper.java`
- `HisExaminationResultMapper.java`
- `HisExaminationReportMapper.java`

### MyBatis XML
- `HisExaminationItemMapper.xml`
- `HisExaminationApplicationMapper.xml`
- `HisExaminationApplicationItemMapper.xml`
- `HisExaminationResultMapper.xml`
- `HisExaminationReportMapper.xml`

### Service 层
- `HisExaminationService.java` - 服务接口
- `HisExaminationServiceImpl.java` - 服务实现

### Controller 层
- `MerchantHisExaminationController.java` - 商家端控制器

### 数据库迁移
- `V2026.04.26.001__create_his_examination_tables.sql` - 数据库建表脚本

---

## 联系方式

如有问题，请联系开发团队。
