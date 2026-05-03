const fs = require('fs');
const path = require('path');

// 数据库中已存在的28个表
const existingTables = new Set([
  'activity', 'address', 'admin', 'announcement', 'appointment', 'cart', 
  'category', 'favorite', 'forum_comment', 'forum_post', 'merchant', 
  'merchant_settings', 'notification', 'operation_log', 'permission', 'pet', 
  'product', 'product_order', 'product_order_item', 'review', 'role', 
  'role_permission', 'scheduled_task', 'search_history', 'service', 
  'system_config', 'system_settings', 'user'
]);

// 从comparison-result.txt提取的缺失表列表（按模块分组）
const missingTableModuleMap = {
  // analytics 模块
  'analytics': [
    'analytics_business_metrics','analytics_chart_configs','analytics_daily_stats',
    'analytics_dashboard_configs','analytics_data_source','analytics_dimension',
    'analytics_event','analytics_funnel_stats','analytics_hourly_stats',
    'analytics_metric','analytics_predictions','analytics_realtime_metrics',
    'analytics_report_config','analytics_report_fields','analytics_report_logs',
    'analytics_service_stats','analytics_user_behavior'
  ],
  // bi 模块
  'bi': [
    'bi_alert_action','bi_alert_log','bi_alert_rule','bi_collection_log',
    'bi_collection_task','bi_data_warehouse','bi_merchant_weight',
    'bi_recommendation','bi_report','bi_report_template'
  ],
  // crm 模块
  'crm': [
    'crm_coupon','crm_coupon_instance','crm_customer','crm_customer_followup',
    'crm_customer_service_agent','crm_customer_service_satisfaction',
    'crm_customer_service_script','crm_customer_service_ticket',
    'crm_customer_tag','crm_marketing_campaign','crm_member','crm_member_benefit',
    'crm_member_level','crm_member_points','crm_member_points_log',
    'crm_member_statistics','crm_referral','crm_reputation_incentive',
    'crm_reputation_review','crm_reputation_statistics','crm_satisfaction_survey',
    'crm_service_request','crm_survey_response','crm_user_behavior',
    'crm_user_profile','crm_user_risk','crm_user_tag'
  ],
  // erp 模块
  'erp': [
    'erp_cold_chain_record','erp_cold_chain_temperature','erp_commission_settlement',
    'erp_deposit_management','erp_finance_balance_sheet','erp_finance_cash_flow',
    'erp_finance_cost','erp_finance_expense','erp_finance_income_statement',
    'erp_finance_invoice','erp_finance_profit','erp_finance_reconciliation',
    'erp_finance_report','erp_finance_revenue','erp_finance_statement',
    'erp_finance_tax','erp_inventory','erp_inventory_check','erp_inventory_consumable',
    'erp_inventory_in_record','erp_inventory_ledger','erp_inventory_medicine',
    'erp_inventory_out_record','erp_inventory_product','erp_inventory_transfer',
    'erp_inventory_warning','erp_purchase_check','erp_purchase_order',
    'erp_purchase_order_item','erp_purchase_plan','erp_purchase_refund',
    'erp_purchase_report','erp_refund_management','erp_sales_analysis',
    'erp_sales_discount','erp_sales_exception','erp_sales_ledger',
    'erp_sales_order','erp_sales_order_item','erp_sales_ranking',
    'erp_sales_statistics','erp_stock_in_record','erp_stock_out_record',
    'erp_supplier','erp_supplier_evaluation','erp_warehouse',
    'erp_warehouse_equipment','erp_warehouse_location','erp_warehouse_shelf',
    'erp_warehouse_staff','erp_warehouse_zone'
  ],
  // finance 模块
  'finance': [
    'finance_invoice','finance_transaction','financial_statement'
  ],
  // his 模块 (Healthcare Information System)
  'his': [
    'his_consultation_record','his_diagnosis_result','his_disinfection_record',
    'his_drug','his_drug_category','his_drug_inbound','his_drug_inventory',
    'his_drug_outbound','his_drug_stock_warning','his_examination_application',
    'his_examination_application_item','his_examination_item','his_examination_report',
    'his_examination_result','his_medical_record','his_medical_record_attachment',
    'his_medical_record_detail','his_medical_record_permission','his_prescription',
    'his_prescription_item','his_surgery_appointment','his_surgery_instrument',
    'his_surgery_record','his_surgery_room','his_treatment_fee','his_treatment_plan',
    'his_treatment_record'
  ],
  // oa 模块
  'oa': [
    'oa_approval','oa_approval_instance','oa_approval_node','oa_approval_process',
    'oa_approval_record','oa_asset','oa_contact','oa_document','oa_document_read',
    'oa_leave','oa_library','oa_material','oa_material_category','oa_meeting',
    'oa_meeting_room','oa_notice','oa_operation_log','oa_overtime','oa_performance',
    'oa_project','oa_reimbursement','oa_reminder','oa_schedule','oa_task',
    'oa_task_log','oa_training','oa_travel','oa_vehicle','oa_work_report'
  ],
  // pms 模块 (Pet Management System)
  'pms': [
    'pms_appointment','pms_appointment_exception','pms_appointment_queue',
    'pms_appointment_reminder','pms_improvement_suggestion','pms_operation_project',
    'pms_price_guide','pms_project_metrics','pms_project_task',
    'pms_resource_schedule','pms_review_tag','pms_service_audit',
    'pms_service_category','pms_service_exception','pms_service_feedback',
    'pms_service_improvement','pms_service_item','pms_service_package',
    'pms_service_package_item','pms_service_process','pms_service_quality_check',
    'pms_service_quality_monitor','pms_service_record','pms_service_record_item',
    'pms_service_review','pms_service_standard','pms_service_training',
    'pms_technician','pms_technician_assessment','pms_technician_commission',
    'pms_technician_leave','pms_technician_schedule','pms_technician_skill',
    'pms_technician_training','pms_training_record','pms_violation_record'
  ],
  // risk 模块
  'risk': [
    'risk_attack_record','risk_audit_log','risk_brush_order_detection',
    'risk_brush_user','risk_content','risk_content_audit','risk_content_report',
    'risk_data_access_log','risk_data_anomaly','risk_data_compliance_check',
    'risk_data_export_audit','risk_fake_qualification','risk_image_audit',
    'risk_image_blacklist','risk_login_log','risk_login_record',
    'risk_malicious_order','risk_merchant_qualification','risk_model',
    'risk_price_baseline','risk_price_monitor','risk_qualification_audit',
    'risk_qualification_expiry','risk_qualification_record','risk_rule',
    'risk_rule_config','risk_rule_hit_log','risk_security_event',
    'risk_sensitive_word','risk_transaction','risk_transaction_record',
    'risk_transaction_warning','risk_vulnerability_record','risk_warning',
    'risk_warning_config','risk_warning_record'
  ],
  // audit 模块
  'audit': [
    'audit_api_log','audit_ip_blacklist','audit_login_log','audit_operation_log',
    'audit_rate_limit_config','audit_security_alert'
  ],
  // platform 模块
  'platform': [
    'platform_announcement','platform_compliance_policy','platform_dispute_process',
    'platform_distribution','platform_distribution_order','platform_distribution_withdrawal',
    'platform_flash_order','platform_group_buying','platform_group_order',
    'platform_income','platform_info','platform_marketing_channel',
    'platform_policy','platform_privacy_config','platform_qualification_audit',
    'platform_revenue','platform_rule','platform_satisfaction_survey',
    'platform_service_dispute','platform_setting','platform_survey_response'
  ],
  // 其他模块/通用
  'other': []
};

// Java类型 -> MySQL类型映射
function javaTypeToMySqlType(javaType, fieldName) {
  const typeMap = {
    'Long': 'BIGINT',
    'Integer': 'INT',
    'int': 'INT',
    'String': 'VARCHAR(255)',
    'BigDecimal': 'DECIMAL(10,2)',
    'Double': 'DOUBLE',
    'Float': 'FLOAT',
    'Boolean': 'TINYINT(1)',
    'boolean': 'TINYINT(1)',
    'LocalDateTime': 'DATETIME',
    'LocalDate': 'DATE',
    'LocalTime': 'TIME',
    'byte[]': 'LONGBLOB',
    'Byte': 'TINYINT',
    'Short': 'SMALLINT',
  };
  
  // Check if it's an enum
  if (javaType && !typeMap[javaType] && javaType[0] === javaType[0].toUpperCase() && 
      !['Integer','Long','String','BigDecimal','Double','Float','Boolean','LocalDateTime','LocalDate','LocalTime','Byte','Short','List','Map','Set','Date','BigInteger'].includes(javaType)) {
    return 'VARCHAR(50)'; // Enum type stored as string
  }
  
  return typeMap[javaType] || 'VARCHAR(255)';
}

// Convert camelCase to snake_case
function camelToSnake(str) {
  return str.replace(/([A-Z])/g, '_$1').toLowerCase();
}

// Parse entity class and return table structure
function parseEntity(content, filePath) {
  const lines = content.split('\n');
  const tableName = extractTableName(content, filePath);
  
  if (!tableName || existingTables.has(tableName)) {
    return null;
  }
  
  const columns = [];
  let primaryKeys = [];
  let autoIncrementHandled = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip static fields
    if (line.startsWith('private static')) continue;
    
    // Skip @TableField(exist = false) - non-database fields
    if (line.includes('@TableField(exist = false)') || line.includes('@TableField(exist=false)')) {
      // Skip the field declaration on next line
      i++;
      continue;
    }
    
    // Match field declaration: private Type fieldName;
    const fieldMatch = line.match(/^private\s+(\S+)\s+(\w+)\s*;?\s*$/);
    if (fieldMatch) {
      let javaType = fieldMatch[1];
      let fieldName = fieldMatch[2];
      
      // Check if there's a @TableField annotation with column name
      let columnName = fieldName;
      let hasTableFieldAnnotation = false;
      if (i > 0) {
        const prevLine = lines[i - 1].trim();
        const tableFieldMatch = prevLine.match(/@TableField\s*\(\s*value\s*=\s*["'](\w+)["']/);
        if (tableFieldMatch) {
          columnName = tableFieldMatch[1];
          hasTableFieldAnnotation = true;
        }
        // Skip if exist = false
        if (prevLine.includes('exist = false') || prevLine.includes('exist=false')) {
          continue;
        }
      }
      
      // If no @TableField annotation, convert camelCase to snake_case
      if (!hasTableFieldAnnotation) {
        columnName = camelToSnake(fieldName);
      }
      
      // Check @TableId - only first one gets AUTO_INCREMENT
      let isPrimary = false;
      let isAutoIncrement = false;
      if (i > 0 && lines[i-1].trim().includes('@TableId')) {
        isPrimary = true;
        primaryKeys.push(columnName);
        if (!autoIncrementHandled) {
          isAutoIncrement = true;
          autoIncrementHandled = true;
        }
      }
      
      let mysqlType;
      if (isPrimary && isAutoIncrement) {
        mysqlType = 'INT AUTO_INCREMENT PRIMARY KEY';
      } else if (isPrimary) {
        mysqlType = javaTypeToMySqlType(javaType, fieldName) + ' NOT NULL';
      } else {
        mysqlType = javaTypeToMySqlType(javaType, fieldName);
      }
      
      columns.push({
        name: columnName,
        type: mysqlType,
        isPrimary,
        isAutoIncrement
      });
    }
  }
  
  // If multiple primary keys, remove PRIMARY KEY from first and add composite key
  if (primaryKeys.length > 1) {
    columns.forEach(col => {
      if (col.isPrimary && col.isAutoIncrement) {
        col.type = 'INT NOT NULL AUTO_INCREMENT';
        col.isAutoIncrement = false;
      }
    });
  }
  
  return { tableName, columns, primaryKeys };
}

// Extract table name from @TableName annotation or camelCase conversion
function extractTableName(content, filePath) {
  const tableNameMatch = content.match(/@TableName\s*\(\s*["'](\w+)["']/);
  if (tableNameMatch) {
    return tableNameMatch[1];
  }
  
  // Derive from class name
  const classMatch = content.match(/class\s+(\w+)\s/);
  if (classMatch) {
    const className = classMatch[1];
    // Convert PascalCase to snake_case
    return className.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
  }
  
  // Derive from filename
  const fileName = path.basename(filePath, '.java');
  return fileName.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
}

// Generate CREATE TABLE SQL
function generateCreateTable(table) {
  const { tableName, columns, primaryKeys } = table;
  
  if (columns.length === 0) return null;
  
  // Ensure id column exists and is first
  let hasId = columns.some(c => c.name === 'id');
  if (!hasId && primaryKeys.length === 0) {
    columns.unshift({ name: 'id', type: 'INT AUTO_INCREMENT PRIMARY KEY', isPrimary: true, isAutoIncrement: true });
  }
  
  // Ensure created_at and updated_at exist
  const hasCreatedAt = columns.some(c => c.name === 'created_at');
  const hasUpdatedAt = columns.some(c => c.name === 'updated_at');
  
  const columnDefs = columns.map(col => {
    let colDef = `  \`${col.name}\` ${col.type}`;
    if (!col.isPrimary) {
      colDef += ' NULL';
    }
    return colDef;
  });
  
  // Add composite primary key if multiple primary keys
  if (primaryKeys.length > 1) {
    columnDefs.push(`  PRIMARY KEY (${primaryKeys.map(pk => `\`${pk}\``).join(', ')})`);
  }
  
  if (!hasCreatedAt) {
    columnDefs.push("  `created_at` DATETIME NULL");
  }
  if (!hasUpdatedAt) {
    columnDefs.push("  `updated_at` DATETIME NULL");
  }
  
  const sql = `DROP TABLE IF EXISTS \`${tableName}\`;
CREATE TABLE IF NOT EXISTS \`${tableName}\` (
${columnDefs.join(',\n')}
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='${tableName}';
`;
  
  return sql;
}

// Main execution
async function main() {
  const entityDir = path.join(__dirname, 'src', 'main', 'java', 'com', 'petshop');
  const allEntityFiles = [];
  
  // Recursively find all Java files in entity directories
  function findEntityFiles(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        findEntityFiles(fullPath);
      } else if (entry.name.endsWith('.java')) {
        allEntityFiles.push(fullPath);
      }
    }
  }
  
  // Search in all possible entity directories
  const searchDirs = [
    path.join(entityDir, 'entity'),
    path.join(entityDir, 'orderhub', 'entity'),
    path.join(entityDir, 'finance', 'entity'),
    path.join(entityDir, 'merchant', 'lifecycle', 'entity'),
  ];
  
  for (const dir of searchDirs) {
    findEntityFiles(dir);
  }
  
  console.log(`Found ${allEntityFiles.length} entity files`);
  
  const generatedTables = new Set();
  const sqlStatements = [];
  let successCount = 0;
  let errorCount = 0;
  const errors = [];
  
  for (const filePath of allEntityFiles) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const table = parseEntity(content, filePath);
      
      if (table && !generatedTables.has(table.tableName) && !existingTables.has(table.tableName)) {
        const sql = generateCreateTable(table);
        if (sql) {
          sqlStatements.push(sql);
          generatedTables.add(table.tableName);
          successCount++;
        }
      }
    } catch (e) {
      errorCount++;
      errors.push(`Error parsing ${filePath}: ${e.message}`);
    }
  }
  
  // Build the final SQL file content
  const header = `-- Petshop Database Migration Script
-- Generated: ${new Date().toISOString()}
-- Description: Create ${generatedTables.size} missing tables
-- Database: petshop (MySQL 8.0)
-- Existing tables: ${existingTables.size}
-- New tables: ${generatedTables.size}

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

`;

  const footer = `
SET FOREIGN_KEY_CHECKS = 1;
`;

  const fullSql = header + sqlStatements.join('\n') + footer;
  
  // Write to file
  const outputPath = path.join(__dirname, 'create-missing-tables.sql');
  fs.writeFileSync(outputPath, fullSql, 'utf-8');
  
  console.log(`\n========================================`);
  console.log(`SQL Migration Script Generated`);
  console.log(`========================================`);
  console.log(`Output file: ${outputPath}`);
  console.log(`Tables generated: ${generatedTables.size}`);
  console.log(`Errors: ${errorCount}`);
  console.log(`\nGenerated tables:`);
  Array.from(generatedTables).sort().forEach((name, i) => {
    console.log(`  ${i + 1}. ${name}`);
  });
  
  if (errors.length > 0) {
    console.log(`\nErrors:`);
    errors.forEach(e => console.log(`  - ${e}`));
  }
}

main().catch(console.error);
