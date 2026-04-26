# HIS 病历管理模块和诊疗管理模块 API 接口文档

## 概述

本文档描述了商家端 HIS 系统的病历管理模块和诊疗管理模块的 RESTful API 接口。

### 基础信息

- **基础路径**: `/api/merchant`
- **认证方式**: JWT Token (通过 MerchantUserDetails)
- **数据格式**: JSON
- **字符编码**: UTF-8

---

## 一、病历管理模块

### 1.1 实体类说明

#### HisMedicalRecord (病历主表)
- **描述**: 存储病历基本信息
- **主要字段**:
  - `id`: 病历 ID
  - `recordNumber`: 病历编号
  - `merchantId`: 商家 ID
  - `petId`: 宠物 ID
  - `petName`, `petType`, `petBreed`, `petAge`, `petWeight`, `petGender`: 宠物信息
  - `ownerId`, `ownerName`, `ownerPhone`: 主人信息
  - `doctorId`, `doctorName`: 医生信息
  - `chiefComplaint`: 主诉
  - `presentIllness`: 现病史
  - `physicalExamination`: 体格检查
  - `preliminaryDiagnosis`: 初步诊断
  - `confirmedDiagnosis`: 确诊诊断
  - `status`: 状态 (draft/in_progress/completed/archived)
  - `recordType`: 类型 (initial/return)
  - `urgencyLevel`: 紧急程度 (normal/urgent/critical)

#### HisMedicalRecordDetail (病历明细)
- **描述**: 存储病历的详细项目信息
- **主要字段**:
  - `detailType`: 明细类型 (examination/treatment/medicine/material)
  - `itemId`, `itemName`: 项目信息
  - `quantity`, `unitPrice`, `totalPrice`: 数量和价格
  - `executeStatus`: 执行状态

#### HisConsultationRecord (接诊记录)
- **描述**: 记录接诊过程
- **主要字段**:
  - `inquiryContent`: 问诊内容
  - `clinicalSymptoms`: 临床症状
  - `preliminaryDiagnosis`: 初步诊断
  - `status`: 接诊状态

#### HisDiagnosisResult (诊断结果)
- **描述**: 存储诊断结果
- **主要字段**:
  - `diagnosisType`: 诊断类型
  - `diagnosisName`, `diagnosisCode`: 诊断信息
  - `severityLevel`: 病情等级
  - `prognosis`: 预后情况
  - `reviewStatus`: 审核状态

#### HisPrescription (处方)
- **描述**: 存储处方信息
- **主要字段**:
  - `prescriptionNumber`: 处方编号
  - `prescriptionType`: 处方类型
  - `prescriptionContent`: 处方内容
  - `reviewStatus`: 审核状态
  - `dispensingStatus`: 发药状态

### 1.2 API 接口列表

#### 1.2.1 创建病历
- **接口**: `POST /api/merchant/his/medical-records`
- **描述**: 创建新的电子病历
- **请求参数**:
  ```json
  {
    "petId": 1,
    "doctorId": 100,
    "department": "内科",
    "recordType": "initial",
    "urgencyLevel": "normal",
    "chiefComplaint": "发热、咳嗽",
    "presentIllness": "持续发热 3 天...",
    "pastHistory": "无特殊病史",
    "physicalExamination": "体温 39.5℃...",
    "preliminaryDiagnosis": "上呼吸道感染",
    "diagnosisCode": "J06.9",
    "treatmentPlan": "抗感染治疗...",
    "medicalAdvice": "多饮水，注意休息"
  }
  ```
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "创建成功",
    "data": {
      "id": 1,
      "recordNumber": "MR12026042600001",
      "status": "in_progress",
      "createdAt": "2026-04-26T10:00:00"
    }
  }
  ```

#### 1.2.2 编辑病历
- **接口**: `PUT /api/merchant/his/medical-records/{id}`
- **描述**: 更新病历信息
- **路径参数**: `id` - 病历 ID
- **请求参数**:
  ```json
  {
    "confirmedDiagnosis": "细菌性肺炎",
    "status": "completed",
    "treatmentPlan": "调整抗生素用量..."
  }
  ```
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "更新成功",
    "data": {...}
  }
  ```

#### 1.2.3 归档病历
- **接口**: `POST /api/merchant/his/medical-records/{id}/archive`
- **描述**: 将已完成的病历归档
- **路径参数**: `id` - 病历 ID
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "归档成功"
  }
  ```

#### 1.2.4 检索病历
- **接口**: `GET /api/merchant/his/medical-records/search`
- **描述**: 多条件搜索病历列表
- **查询参数**:
  - `pageNum`: 页码 (默认 1)
  - `pageSize`: 每页数量 (默认 10)
  - `keyword`: 关键字
  - `petName`: 宠物名称
  - `ownerName`: 主人名称
  - `diagnosis`: 诊断
  - `startTime`: 开始时间
  - `endTime`: 结束时间
  - `status`: 状态
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "查询成功",
    "data": [...],
    "total": 100,
    "pageNum": 1,
    "pageSize": 10
  }
  ```

#### 1.2.5 打印病历
- **接口**: `POST /api/merchant/his/medical-records/{id}/print`
- **描述**: 生成病历打印数据
- **路径参数**: `id` - 病历 ID
- **请求参数**:
  ```json
  {
    "printFormat": "A4",
    "paperSize": "standard",
    "orientation": "portrait",
    "copies": 1,
    "includePrescription": true,
    "includeDiagnosis": true,
    "includeExamination": true,
    "includeAttachments": true
  }
  ```
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "生成成功",
    "data": {
      "medicalRecord": {...},
      "prescriptions": [...],
      "diagnosisResults": [...],
      "printTime": "2026-04-26 10:30:00"
    }
  }
  ```

#### 1.2.6 同步病历至用户端
- **接口**: `POST /api/merchant/his/medical-records/{id}/sync-to-user`
- **描述**: 将病历同步到用户端供用户查看
- **路径参数**: `id` - 病历 ID
- **请求参数**:
  ```json
  {
    "syncPrescription": true,
    "syncDiagnosis": true,
    "notifyUser": true
  }
  ```
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "同步成功"
  }
  ```

#### 1.2.7 其他接口
- `GET /api/merchant/his/medical-records/{id}` - 查询病历详情
- `GET /api/merchant/his/medical-records/number/{recordNumber}` - 根据编号查询
- `GET /api/merchant/his/medical-records/pet/{petId}` - 根据宠物 ID 查询
- `DELETE /api/merchant/his/medical-records/{id}` - 删除病历
- `POST /api/merchant/his/medical-records/batch-archive` - 批量归档
- `POST /api/merchant/his/medical-records/{id}/unarchive` - 取消归档
- `POST /api/merchant/his/medical-records/{id}/complete` - 完成病历
- `GET /api/merchant/his/medical-records/pending-archive` - 获取待归档病历
- `POST /api/merchant/his/medical-records/{id}/attachments` - 上传附件
- `GET /api/merchant/his/medical-records/{id}/attachments` - 获取附件列表
- `DELETE /api/merchant/his/medical-records/attachments/{attachmentId}` - 删除附件
- `POST /api/merchant/his/medical-records/{id}/permissions` - 授予权限
- `DELETE /api/merchant/his/medical-records/{id}/permissions/{userId}` - 撤销权限
- `GET /api/merchant/his/medical-records/{id}/permissions` - 获取权限列表
- `POST /api/merchant/his/medical-records/{id}/sync` - 同步到其他机构

---

## 二、诊疗管理模块

### 2.1 实体类说明

#### HisTreatmentPlan (治疗方案)
- **描述**: 存储治疗方案信息
- **主要字段**:
  - `planName`: 治疗方案名称
  - `planType`: 治疗方案类型 (drug/surgery/physiotherapy/other)
  - `planDescription`: 治疗方案描述
  - `treatmentGoal`: 治疗目标
  - `treatmentCycle`: 治疗周期 (天)
  - `treatmentFrequency`: 治疗频率
  - `medicationInstructions`: 用药说明
  - `precautions`: 注意事项
  - `expectedEffect`: 预期效果
  - `estimatedCost`: 费用预估
  - `executionStatus`: 执行状态 (pending/in_progress/completed/cancelled)
  - `startTime`, `endTime`: 开始/结束时间

#### HisTreatmentRecord (治疗记录)
- **描述**: 记录治疗方案的执行情况
- **主要字段**:
  - `treatmentPlanId`: 治疗方案 ID
  - `treatmentId`, `treatmentName`: 治疗项目信息
  - `treatmentType`: 治疗类型
  - `doctorId`, `doctorName`: 执行医生
  - `nurseId`, `nurseName`: 执行护士
  - `plannedExecutionTime`: 计划执行时间
  - `actualExecutionTime`: 实际执行时间
  - `duration`: 治疗时长 (分钟)
  - `processRecord`: 过程记录
  - `treatmentResult`: 治疗结果
  - `adverseReactions`: 不良反应
  - `handlingMeasures`: 处理措施
  - `executionStatus`: 执行状态
  - `isCharged`: 是否收费
  - `feeId`: 费用 ID

#### HisTreatmentFee (费用明细)
- **描述**: 存储诊疗费用明细
- **主要字段**:
  - `feeType`: 费用类型 (registration/examination/treatment/medicine/surgery/material/other)
  - `feeItemName`: 费用项目名称
  - `quantity`: 数量
  - `unitPrice`: 单价
  - `totalAmount`: 总金额
  - `discountAmount`: 折扣金额
  - `actualAmount`: 实际金额
  - `paymentStatus`: 支付状态 (unpaid/paid/refunded)
  - `paymentMethod`: 支付方式

### 2.2 API 接口列表

#### 2.2.1 创建治疗方案
- **接口**: `POST /api/merchant/his/treatment-plans`
- **描述**: 创建治疗方案（包含治疗记录和费用明细）
- **请求参数**:
  ```json
  {
    "medicalRecordId": 1,
    "diagnosisResultId": 1,
    "planName": "抗感染治疗方案",
    "planType": "drug",
    "planDescription": "使用抗生素治疗...",
    "treatmentGoal": "消除感染，恢复健康",
    "treatmentCycle": 7,
    "treatmentFrequency": "每日 2 次",
    "medicationInstructions": "饭后服用",
    "precautions": "避免辛辣食物",
    "expectedEffect": "3 天内退烧",
    "estimatedCost": 500.00,
    "executionStatus": "pending",
    "treatmentRecords": [
      {
        "treatmentId": 100,
        "treatmentName": "静脉注射",
        "treatmentType": "treatment",
        "treatmentDescription": "抗生素静脉注射",
        "doctorId": 1,
        "doctorName": "张医生",
        "plannedExecutionTime": "2026-04-26T14:00:00",
        "duration": 30,
        "isCharged": true,
        "unitPrice": 200.00,
        "quantity": 1
      }
    ]
  }
  ```
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "创建成功",
    "data": {
      "id": 1,
      "planName": "抗感染治疗方案",
      "executionStatus": "pending",
      "treatmentRecords": [
        {
          "id": 1,
          "treatmentName": "静脉注射",
          "executionStatus": "pending",
          "feeAmount": 200.00
        }
      ],
      "feeSummary": {
        "totalAmount": 500.00,
        "paidAmount": 0.00,
        "unpaidAmount": 500.00
      }
    }
  }
  ```

#### 2.2.2 更新治疗方案
- **接口**: `PUT /api/merchant/his/treatment-plans/{id}`
- **描述**: 更新治疗方案（包含治疗记录）
- **路径参数**: `id` - 治疗方案 ID
- **请求参数**: 同创建接口
- **返回示例**: 同创建接口

#### 2.2.3 检索治疗方案
- **接口**: `GET /api/merchant/his/treatment-plans`
- **描述**: 根据条件检索治疗方案列表
- **查询参数**:
  - `medicalRecordId`: 病历 ID（可选）
  - `executionStatus`: 执行状态（可选）
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "查询成功",
    "data": [
      {
        "id": 1,
        "planName": "抗感染治疗方案",
        "planType": "drug",
        "executionStatus": "in_progress",
        "createdAt": "2026-04-26T10:00:00"
      }
    ]
  }
  ```

#### 2.2.4 计算诊疗费用
- **接口**: `POST /api/merchant/his/medical-fees/calculate`
- **描述**: 根据费用项目计算诊疗费用，支持折扣和医保报销计算
- **请求参数**:
  ```json
  {
    "medicalRecordId": 1,
    "treatmentPlanId": 1,
    "feeItems": [
      {
        "feeType": "treatment",
        "feeItemId": 100,
        "feeItemName": "静脉注射",
        "quantity": 1,
        "unitPrice": 200.00,
        "discountRate": 0.9,
        "isInsuranceItem": true,
        "insuranceRate": 0.6
      },
      {
        "feeType": "medicine",
        "feeItemId": 200,
        "feeItemName": "阿莫西林",
        "quantity": 10,
        "unitPrice": 15.00,
        "discountRate": 1.0,
        "isInsuranceItem": false
      }
    ]
  }
  ```
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "计算成功",
    "data": {
      "feeDetails": [
        {
          "feeType": "treatment",
          "feeItemName": "静脉注射",
          "quantity": 1,
          "unitPrice": 200.00,
          "originalAmount": 200.00,
          "discountAmount": 20.00,
          "discountedAmount": 180.00,
          "insuranceAmount": 108.00,
          "selfPayAmount": 72.00
        }
      ],
      "feeSummary": {
        "totalOriginalAmount": 350.00,
        "totalDiscountAmount": 20.00,
        "totalDiscountedAmount": 330.00,
        "totalInsuranceAmount": 108.00,
        "totalSelfPayAmount": 222.00,
        "typeSummaries": [
          {
            "feeType": "treatment",
            "feeTypeName": "治疗费",
            "itemCount": 1,
            "totalAmount": 180.00,
            "insuranceAmount": 108.00,
            "selfPayAmount": 72.00
          }
        ]
      }
    }
  }
  ```

#### 2.2.5 更新治疗记录状态
- **接口**: `PUT /api/merchant/his/treatment-records/{id}/status`
- **描述**: 更新治疗记录的执行状态，支持状态流转验证
- **路径参数**: `id` - 治疗记录 ID
- **请求参数**:
  ```json
  {
    "executionStatus": "completed",
    "treatmentResult": "治疗顺利，无不良反应",
    "adverseReactions": "无",
    "handlingMeasures": "",
    "remarks": "患者状态良好"
  }
  ```
- **返回示例**:
  ```json
  {
    "code": 200,
    "message": "更新成功",
    "data": {
      "id": 1,
      "treatmentName": "静脉注射",
      "executionStatus": "completed",
      "actualExecutionTime": "2026-04-26T14:30:00",
      "treatmentResult": "治疗顺利，无不良反应"
    }
  }
  ```

#### 2.2.6 其他接口
- `POST /api/merchant/treatments/consultations` - 创建接诊记录
- `GET /api/merchant/treatments/consultations/medical-record/{medicalRecordId}` - 获取接诊记录列表
- `POST /api/merchant/treatments/consultations/{id}/complete` - 完成接诊
- `POST /api/merchant/treatments/diagnoses` - 创建诊断结果
- `GET /api/merchant/treatments/diagnoses/medical-record/{medicalRecordId}` - 获取诊断结果列表
- `POST /api/merchant/treatments/diagnoses/{id}/review` - 审核诊断结果
- `GET /api/merchant/treatments/treatment-plans/medical-record/{medicalRecordId}` - 获取治疗方案列表
- `POST /api/merchant/treatments/treatment-plans/{id}/execute` - 执行治疗方案
- `POST /api/merchant/treatments/treatment-plans/{id}/complete` - 完成治疗方案
- `POST /api/merchant/treatments/prescriptions` - 创建处方
- `GET /api/merchant/treatments/prescriptions/medical-record/{medicalRecordId}` - 获取处方列表
- `GET /api/merchant/treatments/prescriptions/{id}/items` - 获取处方明细
- `POST /api/merchant/treatments/prescriptions/{id}/review` - 审核处方
- `POST /api/merchant/treatments/prescriptions/{id}/dispense` - 发药
- `GET /api/merchant/treatments/prescriptions/pending-review` - 获取待审核处方
- `POST /api/merchant/treatments/fees` - 添加费用明细
- `GET /api/merchant/treatments/fees/medical-record/{medicalRecordId}` - 获取费用列表
- `POST /api/merchant/treatments/fees/{id}/pay` - 支付费用
- `GET /api/merchant/treatments/fees/statistics/total` - 统计总收入
- `GET /api/merchant/treatments/fees/statistics/by-type` - 按费用类型统计
- `GET /api/merchant/his/treatment-plans/{id}` - 获取治疗方案详情
- `GET /api/merchant/his/treatment-records/plan/{planId}` - 获取治疗记录列表
- `GET /api/merchant/his/fee-summary/{medicalRecordId}` - 获取费用汇总信息

---

## 三、状态流转说明

### 3.1 病历状态流转
```
draft (草稿) → in_progress (进行中) → completed (已完成) → archived (已归档)
```

### 3.2 接诊状态流转
```
pending (待接诊) → in_progress (接诊中) → completed (已完成)
```

### 3.3 诊断审核状态流转
```
pending (待审核) → approved (已通过) / rejected (已拒绝)
```

### 3.4 治疗方案执行状态流转
```
pending (待执行) → in_progress (执行中) → completed (已完成) / cancelled (已取消)
```

### 3.5 治疗记录执行状态流转
```
pending (待执行) → in_progress (执行中) → completed (已完成) / cancelled (已取消) / exception (异常)
```
- `pending` → `in_progress`, `cancelled`
- `in_progress` → `completed`, `exception`, `cancelled`
- `exception` → `in_progress`, `cancelled`

### 3.6 处方审核状态流转
```
pending (待审核) → approved (已通过) / rejected (已拒绝)
```

### 3.7 处方发药状态流转
```
pending (待发药) → dispensed (已发药) / cancelled (已取消)
```

### 3.8 费用支付状态流转
```
unpaid (未支付) → paid (已支付) / refunded (已退款)
```

---

## 四、费用计算规则

### 4.1 计算公式
```
原价总额 = 单价 × 数量
折扣金额 = 原价总额 × (1 - 折扣率)
折扣后金额 = 原价总额 - 折扣金额
医保报销金额 = 折扣后金额 × 医保报销比例
自付金额 = 折扣后金额 - 医保报销金额
```

### 4.2 费用类型
- `registration`: 挂号费
- `examination`: 检查费
- `treatment`: 治疗费
- `medicine`: 药品费
- `surgery`: 手术费
- `material`: 材料费
- `other`: 其他

---

## 五、错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 六、注意事项

1. **时间格式**: 所有时间字段使用 ISO 8601 格式，如 `2026-04-26T10:00:00`
2. **金额精度**: 所有金额字段保留 2 位小数
3. **分页参数**: 默认页码为 1，默认每页数量为 10
4. **状态验证**: 状态流转必须符合定义的流转规则
5. **权限控制**: 所有接口都需要商家用户认证
6. **数据一致性**: 创建治疗方案时会自动创建关联的治疗记录和费用明细

---

## 七、数据库表结构

详细表结构请参考数据库迁移文件：
`src/main/resources/db/migration/V2026.04.26.002__create_his_medical_and_treatment_tables.sql`

主要表列表:
1. `his_medical_record` - 病历主表
2. `his_medical_record_detail` - 病历明细表
3. `his_consultation_record` - 接诊记录表
4. `his_diagnosis_result` - 诊断结果表
5. `his_prescription` - 处方表
6. `his_prescription_item` - 处方明细表
7. `his_treatment_plan` - 治疗方案表
8. `his_treatment_record` - 治疗记录表
9. `his_treatment_fee` - 费用明细表
10. `his_medical_record_attachment` - 病历附件表
11. `his_medical_record_permission` - 病历权限表
