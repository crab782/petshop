# PowerShell script to add unique @Component annotations to conflicting mapper files

$filesToFix = @(
    # Subdirectory mappers - need unique names with prefix
    @{Path='src\main\java\com\petshop\mapper\platform\AppointmentRuleMapper.java'; BeanName='platformAppointmentRuleMapper'},
    @{Path='src\main\java\com\petshop\mapper\category\CategoryAccessRuleMapper.java'; BeanName='categoryAccessRuleMapper'},
    @{Path='src\main\java\com\petshop\mapper\config\ConfigHistoryMapper.java'; BeanName='configHistoryMapper'},
    @{Path='src\main\java\com\petshop\mapper\marketing\CouponMapper.java'; BeanName='marketingCouponMapper'},
    @{Path='src\main\java\com\petshop\mapper\crm\CrmMemberLevelMapper.java'; BeanName='crmMemberLevelMapper'},
    @{Path='src\main\java\com\petshop\mapper\crm\CrmMemberPointsLogMapper.java'; BeanName='crmMemberPointsLogMapper'},
    @{Path='src\main\java\com\petshop\mapper\cs\CustomerServiceSessionMapper.java'; BeanName='csCustomerServiceSessionMapper'},
    @{Path='src\main\java\com\petshop\orderhub\mapper\EscrowAccountMapper.java'; BeanName='orderhubEscrowAccountMapper'},
    @{Path='src\main\java\com\petshop\orderhub\mapper\EscrowTransactionMapper.java'; BeanName='orderhubEscrowTransactionMapper'},
    @{Path='src\main\java\com\petshop\mapper\finance\InvoiceMapper.java'; BeanName='financeInvoiceMapper'},
    @{Path='src\main\java\com\petshop\mapper\market\HardwareDeviceMapper.java'; BeanName='marketHardwareDeviceMapper'},
    @{Path='src\main\java\com\petshop\mapper\his\HisExaminationApplicationMapper.java'; BeanName='hisExaminationApplicationMapper'},
    @{Path='src\main\java\com\petshop\mapper\his\HisExaminationItemMapper.java'; BeanName='hisExaminationItemMapper'},
    @{Path='src\main\java\com\petshop\mapper\his\HisExaminationReportMapper.java'; BeanName='hisExaminationReportMapper'},
    @{Path='src\main\java\com\petshop\mapper\his\HisExaminationResultMapper.java'; BeanName='hisExaminationResultMapper'},
    @{Path='src\main\java\com\petshop\mapper\orderhub\InvoiceApplicationMapper.java'; BeanName='orderhubInvoiceApplicationMapper'},
    @{Path='src\main\java\com\petshop\mapper\orderhub\InvoiceMapper.java'; BeanName='orderhubInvoiceMapper'},
    @{Path='src\main\java\com\petshop\mapper\content\KnowledgeCategoryMapper.java'; BeanName='contentKnowledgeCategoryMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\OperationAttendanceMapper.java'; BeanName='platformOperationAttendanceMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\OperationPerformanceMapper.java'; BeanName='platformOperationPerformanceMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\OperationPermissionMapper.java'; BeanName='platformOperationPermissionMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\OperationRoleMapper.java'; BeanName='platformOperationRoleMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\OperationSalaryMapper.java'; BeanName='platformOperationSalaryMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\OperationUserMapper.java'; BeanName='platformOperationUserMapper'},
    @{Path='src\main\java\com\petshop\mapper\orderhub\OrderItemMapper.java'; BeanName='orderhubOrderItemMapper'},
    @{Path='src\main\java\com\petshop\mapper\orderhub\OrderUnifiedMapper.java'; BeanName='orderhubOrderUnifiedMapper'},
    @{Path='src\main\java\com\petshop\mapper\erp\finance\PlatformRevenueMapper.java'; BeanName='erpFinancePlatformRevenueMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\PlatformRuleMapper.java'; BeanName='platformPlatformRuleMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\PlatformSettingMapper.java'; BeanName='platformPlatformSettingMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\PricingRuleMapper.java'; BeanName='platformPricingRuleMapper'},
    @{Path='src\main\java\com\petshop\mapper\category\ProductCategoryMapper.java'; BeanName='categoryProductCategoryMapper'},
    @{Path='src\main\java\com\petshop\mapper\erp\product\ProductCategoryMapper.java'; BeanName='erpProductCategoryMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\PromotionRuleMapper.java'; BeanName='platformPromotionRuleMapper'},
    @{Path='src\main\java\com\petshop\mapper\erp\purchase\PurchaseOrderMapper.java'; BeanName='erpPurchasePurchaseOrderMapper'},
    @{Path='src\main\java\com\petshop\mapper\erp\supply\PurchaseOrderMapper.java'; BeanName='erpSupplyPurchaseOrderMapper'},
    @{Path='src\main\java\com\petshop\mapper\orderhub\RefundApplicationMapper.java'; BeanName='orderhubRefundApplicationMapper'},
    @{Path='src\main\java\com\petshop\mapper\orderhub\RefundTransactionMapper.java'; BeanName='orderhubRefundTransactionMapper'},
    @{Path='src\main\java\com\petshop\mapper\erp\purchase\SupplierMapper.java'; BeanName='erpPurchaseSupplierMapper'},
    @{Path='src\main\java\com\petshop\mapper\erp\supply\SupplierMapper.java'; BeanName='erpSupplySupplierMapper'},
    @{Path='src\main\java\com\petshop\mapper\platform\TransactionRuleMapper.java'; BeanName='platformTransactionRuleMapper'},
    @{Path='src\main\java\com\petshop\mapper\content\UgcContentMapper.java'; BeanName='contentUgcContentMapper'},
    @{Path='src\main\java\com\petshop\mapper\erp\finance\FinanceInvoiceMapper.java'; BeanName='erpFinanceInvoiceMapper'},
    @{Path='src\main\java\com\petshop\mapper\finance\FianceInvoiceMapper.java'; BeanName='financeFianceInvoiceMapper'}
)

foreach ($item in $filesToFix) {
    $filePath = $item.Path
    $beanName = $item.BeanName
    
    if (-not (Test-Path $filePath)) {
        Write-Host "SKIP (not found): $filePath"
        continue
    }
    
    $content = Get-Content $filePath -Raw -Encoding UTF8
    
    # Check if @Component already exists
    if ($content -match '@Component') {
        Write-Host "SKIP (already has @Component): $filePath"
        continue
    }
    
    # Add @Component annotation before the interface declaration
    $pattern = '(public interface \w+Mapper)'
    $replacement = "@Component(`"$beanName`")`n`$1"
    $newContent = $content -replace $pattern, $replacement
    
    # Add import if not present
    if ($newContent -notmatch 'import org\.springframework\.stereotype\.Component') {
        # Find the last import line and add after it
        $lines = $newContent -split "`n"
        $lastImportIndex = -1
        for ($i = 0; $i -lt $lines.Length; $i++) {
            if ($lines[$i] -match '^import ') {
                $lastImportIndex = $i
            }
        }
        if ($lastImportIndex -ge 0) {
            $newLines = @()
            for ($i = 0; $i -lt $lines.Length; $i++) {
                $newLines += $lines[$i]
                if ($i -eq $lastImportIndex) {
                    $newLines += 'import org.springframework.stereotype.Component;'
                }
            }
            $newContent = $newLines -join "`n"
        }
    }
    
    # Add @Mapper annotation if not present
    if ($newContent -notmatch '@Mapper') {
        $pattern = '(public interface \w+Mapper)'
        $replacement = "@Mapper`n`$1"
        $newContent = $newContent -replace $pattern, $replacement
    }
    
    Set-Content -Path $filePath -Value $newContent -Encoding UTF8 -NoNewline
    Write-Host "FIXED: $filePath -> @Component(`"$beanName`")"
}

Write-Host "`n=== Done ==="
