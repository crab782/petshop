# 宠物医疗 HIS 系统数据库表结构说明

## 文档信息
- **项目名称**: 宠物医疗 HIS 系统（医院信息系统）
- **数据库版本**: MySQL 8.x
- **字符集**: utf8mb4
- **创建日期**: 2026-04-26
- **总表数**: 44 张

---

## 目录

1. [系统架构](#系统架构)
2. [模块划分](#模块划分)
3. [表结构详细说明](#表结构详细说明)
4. [表关系图](#表关系图)
5. [索引设计](#索引设计)
6. [数据字典](#数据字典)

---

## 系统架构

### 设计理念
- **以病历为核心**: 所有医疗活动围绕病历展开
- **符合医疗标准**: 遵循医疗数据规范和流程
- **数据可追溯**: 完整的操作日志和流水记录
- **模块化设计**: 各模块相对独立又相互关联

### 技术特点
- 使用 InnoDB 存储引擎
- 支持外键约束保证数据一致性
- 合理的索引设计优化查询性能
- JSON 字段存储灵活数据
- 时间戳自动更新

---

## 模块划分

### 1. 病历管理模块（6 张表）
| 序号 | 表名 | 中文名 | 说明 |
|------|------|--------|------|
| 1 | medical_record | 病历表 | 宠物就诊病历主表 |
| 2 | medical_record_detail | 病历详情表 | 病历详细内容 |
| 3 | consultation_record | 接诊记录表 | 医生接诊记录 |
| 4 | diagnosis | 诊断表 | 疾病诊断信息 |
| 5 | prescription | 处方表 | 医疗处方主表 |
| 6 | prescription_item | 处方明细表 | 处方项目明细 |

### 2. 检查检验管理模块（7 张表）
| 序号 | 表名 | 中文名 | 说明 |
|------|------|--------|------|
| 7 | examination_item | 检查项目表 | 检查检验项目目录 |
| 8 | examination_order | 检查申请单表 | 检查检验申请 |
| 9 | examination_order_item | 检查申请明细表 | 申请项目明细 |
| 10 | examination_result | 检查结果表 | 检查检验结果 |
| 11 | examination_report | 检查报告表 | 检查报告主表 |
| 12 | examination_equipment | 检验仪器表 | 仪器设备管理 |
| 13 | quality_control_record | 质控记录表 | 仪器质控记录 |

### 3. 手术室管理模块（8 张表）
| 序号 | 表名 | 中文名 | 说明 |
|------|------|--------|------|
| 14 | operating_room | 手术室表 | 手术室基本信息 |
| 15 | surgery_appointment | 手术预约表 | 手术预约安排 |
| 16 | surgery_record | 手术记录表 | 手术过程记录 |
| 17 | surgical_instrument | 手术器械表 | 手术器械管理 |
| 18 | surgical_instrument_pack | 手术器械包表 | 器械包管理 |
| 19 | surgical_instrument_pack_item | 手术器械包明细表 | 器械包组成 |
| 20 | surgery_schedule | 手术排班表 | 手术排班安排 |
| 21 | anesthesia_record | 麻醉记录表 | 麻醉过程记录 |

### 4. 药品管理模块（14 张表）
| 序号 | 表名 | 中文名 | 说明 |
|------|------|--------|------|
| 22 | drug_category | 药品分类表 | 药品分类目录 |
| 23 | drug | 药品信息表 | 药品基本信息 |
| 24 | drug_inventory | 药品库存表 | 药品库存管理 |
| 25 | drug_inbound | 药品入库表 | 药品入库单 |
| 26 | drug_inbound_item | 药品入库明细表 | 入库明细 |
| 27 | drug_outbound | 药品出库表 | 药品出库单 |
| 28 | drug_outbound_item | 药品出库明细表 | 出库明细 |
| 29 | drug_stocktake | 药品盘点表 | 药品盘点单 |
| 30 | drug_stocktake_item | 药品盘点明细表 | 盘点明细 |
| 31 | drug_supplier | 药品供应商表 | 供应商信息 |
| 32 | drug_purchase_order | 药品采购订单表 | 采购订单 |
| 33 | drug_purchase_order_item | 药品采购订单明细表 | 采购明细 |
| 34 | drug_expiry_warning | 近效期药品预警表 | 效期预警 |
| 35 | drug_inventory_transaction | 药品库存流水表 | 库存变动流水 |

### 5. 治疗管理模块（9 张表）
| 序号 | 表名 | 中文名 | 说明 |
|------|------|--------|------|
| 36 | treatment_item | 治疗项目表 | 治疗项目目录 |
| 37 | treatment_record | 治疗记录表 | 治疗执行记录 |
| 38 | infusion_record | 输液记录表 | 输液过程记录 |
| 39 | injection_record | 注射记录表 | 注射执行记录 |
| 40 | hospitalization | 住院登记表 | 住院登记 |
| 41 | hospitalization_order | 住院医嘱表 | 住院医嘱 |
| 42 | nursing_record | 护理记录表 | 护理记录 |
| 43 | temperature_chart | 体温单表 | 体温记录 |
| 44 | transfer_record | 转科记录表 | 转科记录 |

---

## 表结构详细说明

### 1. medical_record（病历表）

**用途**: 记录宠物就诊的完整病历信息

**核心字段**:
- `id`: 主键
- `record_no`: 病历编号（唯一）
- `pet_id`: 宠物 ID（外键）
- `user_id`: 宠物主人 ID（外键）
- `merchant_id`: 商家/医院 ID（外键）
- `visit_type`: 就诊类型（初诊/复诊/急诊/手术）
- `chief_complaint`: 主诉
- `present_illness`: 现病史
- `vital_signs`: 生命体征（JSON）
- `status`: 病历状态

**业务规则**:
- 病历编号全局唯一
- 一次就诊对应一个病历
- 支持多商家（连锁医院）
- 生命体征使用 JSON 存储（体温、心率、呼吸等）

---

### 2. prescription（处方表）

**用途**: 记录医生开具的医疗处方

**核心字段**:
- `id`: 主键
- `prescription_no`: 处方编号（唯一）
- `record_id`: 病历 ID（外键）
- `prescription_type`: 处方类型（药品/检查/治疗/手术）
- `total_amount`: 总金额
- `status`: 处方状态（待审核/已审核/已发药/已完成/已取消）
- `prescribed_by`: 开方医生 ID
- `approved_by`: 审核医生 ID

**状态流转**:
```
pending → approved → dispensed → completed
                    ↓
                cancelled
```

---

### 3. drug_inventory（药品库存表）

**用途**: 管理药品的批次库存

**核心字段**:
- `id`: 主键
- `drug_id`: 药品 ID（外键）
- `batch_no`: 生产批号
- `expiry_date`: 有效期至
- `current_quantity`: 当前数量
- `available_quantity`: 可用数量
- `locked_quantity`: 锁定数量（已处方未发药）
- `quality_status`: 质量状态（合格/不合格/待检/过期/破损）

**管理特点**:
- 按批次管理库存
- 支持先进先出（FIFO）
- 近效期自动预警
- 锁定库存防止超卖

---

### 4. surgery_appointment（手术预约表）

**用途**: 管理手术预约和安排

**核心字段**:
- `id`: 主键
- `appointment_no`: 预约编号
- `surgery_type`: 手术类型（择期/急诊/诊断/治疗）
- `surgery_level`: 手术级别（小/中/大/复杂）
- `scheduled_date`: 计划日期
- `operating_room_id`: 手术室 ID
- `surgeon_id`: 主刀医生 ID
- `anesthesiologist_id`: 麻醉师 ID
- `status`: 预约状态

**业务流程**:
```
scheduled → confirmed → in_preparation → in_progress → completed
                                              ↓
                                          cancelled
```

---

### 5. hospitalization（住院登记表）

**用途**: 管理宠物住院信息

**核心字段**:
- `id`: 主键
- `admission_no`: 住院编号
- `admission_date`: 入院时间
- `ward_type`: 病区类型（普通/ICU/隔离/手术）
- `bed_no`: 床位号
- `nursing_level`: 护理级别
- `attending_doctor`: 主治医生
- `status`: 住院状态
- `total_cost`: 总费用
- `paid_amount`: 已付金额

**状态**:
- admitted: 已入院
- hospitalized: 住院中
- discharged: 已出院
- transferred: 已转院
- deceased: 死亡
- escaped: 走失

---

## 表关系图

### 核心关系

```
user (用户)
  └── pet (宠物)
        └── medical_record (病历)
              ├── consultation_record (接诊)
              ├── diagnosis (诊断)
              ├── prescription (处方)
              │     └── prescription_item (处方明细)
              ├── examination_order (检查申请)
              │     ├── examination_order_item (申请明细)
              │     ├── examination_result (检查结果)
              │     └── examination_report (检查报告)
              ├── treatment_record (治疗记录)
              │     ├── infusion_record (输液)
              │     └── injection_record (注射)
              ├── surgery_appointment (手术预约)
              │     ├── surgery_record (手术记录)
              │     ├── anesthesia_record (麻醉记录)
              │     └── surgery_schedule (手术排班)
              └── hospitalization (住院)
                    ├── hospitalization_order (医嘱)
                    ├── nursing_record (护理)
                    ├── temperature_chart (体温)
                    └── transfer_record (转科)
```

### 药品管理关系

```
drug_category (药品分类)
  └── drug (药品)
        ├── drug_inventory (库存)
        │     └── drug_inventory_transaction (流水)
        ├── drug_inbound (入库)
        │     └── drug_inbound_item (入库明细)
        ├── drug_outbound (出库)
        │     └── drug_outbound_item (出库明细)
        ├── drug_stocktake (盘点)
        │     └── drug_stocktake_item (盘点明细)
        ├── drug_purchase_order (采购)
        │     └── drug_purchase_order_item (采购明细)
        └── drug_expiry_warning (效期预警)

drug_supplier (供应商)
  └── drug_purchase_order (采购订单)
```

---

## 索引设计

### 主键索引
所有表均使用 `id` BIGINT 作为主键，自增

### 外键索引
- `pet_id`: 宠物相关查询
- `user_id`: 用户相关查询
- `merchant_id`: 商家数据隔离
- `record_id`: 病历关联查询
- `prescription_id`: 处方关联查询

### 业务索引
- `record_no`, `prescription_no`, `order_no` 等编号字段：唯一索引
- `status`: 状态筛选
- `created_at`: 时间排序
- `batch_no`: 药品批次追踪
- `expiry_date`: 近效期查询

### 组合索引
- `(drug_id, batch_no, merchant_id)`: 药品批次唯一性
- `(operating_room_id, schedule_date, start_time, end_time)`: 手术室排班冲突检测

---

## 数据字典

### 枚举值说明

#### visit_type（就诊类型）
- `initial`: 初诊
- `follow_up`: 复诊
- `emergency`: 急诊
- `surgery`: 手术

#### prescription_type（处方类型）
- `medicine`: 药品处方
- `examination`: 检查处方
- `treatment`: 治疗处方
- `surgery`: 手术处方

#### status（通用状态）
- `pending`: 待处理
- `in_progress`: 进行中
- `completed`: 已完成
- `cancelled`: 已取消
- `archived`: 已归档

#### quality_status（质量状态）
- `qualified`: 合格
- `unqualified`: 不合格
- `pending`: 待检
- `expired`: 过期
- `damaged`: 破损

#### nursing_level（护理级别）
- `special`: 特级护理
- `level1`: 一级护理
- `level2`: 二级护理
- `level3`: 三级护理

---

## 数据库初始化步骤

### 1. 创建数据库
```sql
CREATE DATABASE IF NOT EXISTS petshop_his 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

USE petshop_his;
```

### 2. 执行迁移脚本
```bash
# 方式一：执行主迁移文件（推荐）
mysql -u root -p petshop_his < his_main.sql

# 方式二：依次执行各模块
mysql -u root -p petshop_his < his_medical_records.sql
mysql -u root -p petshop_his < his_examination.sql
mysql -u root -p petshop_his < his_surgery.sql
mysql -u root -p petshop_his < his_drug_management.sql
mysql -u root -p petshop_his < his_treatment.sql
```

### 3. 验证迁移
```sql
-- 检查表数量
SELECT COUNT(*) AS table_count 
FROM information_schema.tables 
WHERE table_schema = 'petshop_his';

-- 检查基础数据
SELECT category_name FROM drug_category LIMIT 5;
SELECT item_name FROM examination_item LIMIT 5;
```

---

## 性能优化建议

### 1. 分区策略
对于大数据量表建议分区：
- `medical_record`: 按 `created_at` 年分区
- `drug_inventory_transaction`: 按月分区
- `nursing_record`: 按月分区

### 2. 查询优化
- 避免全表扫描，充分利用索引
- 使用覆盖索引减少回表
- 大表查询使用分页
- 复杂查询使用物化视图

### 3. 归档策略
- 病历数据 3 年后归档
- 库存流水 1 年后归档
- 护理记录 6 个月后归档

---

## 安全建议

### 1. 权限管理
- 应用使用专用数据库账户
- 限制账户权限（最小权限原则）
- 禁止应用账户执行 DDL 操作

### 2. 数据备份
- 每日全量备份
- binlog 实时备份
- 定期恢复演练

### 3. 敏感数据
- 用户手机号加密存储
- 医疗数据访问审计
- 操作日志完整记录

---

## 常见问题

### Q1: 如何保证库存数据一致性？
**A**: 使用事务 + 行级锁，库存变更通过存储过程统一处理

### Q2: 近效期药品如何预警？
**A**: 定时任务调用 `sp_check_drug_expiry` 存储过程

### Q3: 病历修改如何追溯？
**A**: 病历详情表记录每次修改，包含修改人和时间

### Q4: 如何防止处方重复发药？
**A**: 处方状态机控制，只有 pending 状态可发药

---

## 附录

### A. 文件清单
```
migrations/
├── his_main.sql                  # 主迁移文件
├── his_medical_records.sql       # 病历管理模块
├── his_examination.sql           # 检查检验模块
├── his_surgery.sql               # 手术室管理模块
├── his_drug_management.sql       # 药品管理模块
├── his_treatment.sql             # 治疗管理模块
└── HIS_DATABASE_README.md        # 本文档
```

### B. 版本历史
- v1.0.0 (2026-04-26): 初始版本，包含 44 张表

### C. 联系方式
如有疑问，请联系开发团队。

---

**文档结束**
