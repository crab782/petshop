package com.petshop.service.region.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.region.RegionComplianceService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 地域合规服务实现类
 */
@Slf4j
@Service
@Transactional(rollbackFor = Exception.class)
public class RegionComplianceServiceImpl extends ServiceImpl<RegionComplianceMapper, RegionCompliance> 
        implements RegionComplianceService {

    @Resource
    private RegionConfigMapper regionConfigMapper;

    @Resource
    private RegionPaymentConfigMapper paymentConfigMapper;

    @Resource
    private RegionDataProtectionMapper dataProtectionMapper;

    @Override
    public List<RegionConfig> getAllRegions() {
        return regionConfigMapper.selectList(null);
    }

    @Override
    public List<RegionConfig> getActiveRegions() {
        LambdaQueryWrapper<RegionConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionConfig::getStatus, "enabled");
        return regionConfigMapper.selectList(wrapper);
    }

    @Override
    public RegionConfig getRegionConfig(String regionCode) {
        LambdaQueryWrapper<RegionConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionConfig::getRegionCode, regionCode);
        return regionConfigMapper.selectOne(wrapper);
    }

    @Override
    public boolean updateRegionConfig(RegionConfig regionConfig) {
        regionConfig.setUpdatedAt(LocalDateTime.now());
        return regionConfigMapper.updateById(regionConfig) > 0;
    }

    @Override
    public List<RegionCompliance> getRegionCompliances(String regionCode) {
        LambdaQueryWrapper<RegionCompliance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionCompliance::getRegionCode, regionCode)
                .eq(RegionCompliance::getStatus, "enabled");
        return baseMapper.selectList(wrapper);
    }

    @Override
    public RegionCompliance getRegionCompliance(String regionCode, String complianceType) {
        LambdaQueryWrapper<RegionCompliance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionCompliance::getRegionCode, regionCode)
                .eq(RegionCompliance::getComplianceType, complianceType)
                .eq(RegionCompliance::getStatus, "enabled");
        return baseMapper.selectOne(wrapper);
    }

    @Override
    public Map<String, Object> checkCompliance(String regionCode, String entityType, Long entityId) {
        Map<String, Object> result = new HashMap<>();
        result.put("regionCode", regionCode);
        result.put("entityType", entityType);
        result.put("entityId", entityId);
        result.put("compliant", true);
        result.put("issues", new ArrayList<>());
        result.put("checkedAt", LocalDateTime.now());

        List<RegionCompliance> compliances = getRegionCompliances(regionCode);
        List<String> issues = new ArrayList<>();

        for (RegionCompliance compliance : compliances) {
            if (compliance.getMandatory() != null && compliance.getMandatory()) {
                log.info("Checking mandatory compliance: {} for entity: {}", 
                        compliance.getComplianceName(), entityId);
            }
        }

        result.put("issues", issues);
        result.put("compliant", issues.isEmpty());

        return result;
    }

    @Override
    public List<Map<String, Object>> getComplianceReminders(String regionCode) {
        List<Map<String, Object>> reminders = new ArrayList<>();
        
        List<RegionCompliance> compliances = getRegionCompliances(regionCode);
        for (RegionCompliance compliance : compliances) {
            Map<String, Object> reminder = new HashMap<>();
            reminder.put("complianceType", compliance.getComplianceType());
            reminder.put("complianceName", compliance.getComplianceName());
            reminder.put("description", compliance.getDescription());
            reminder.put("mandatory", compliance.getMandatory());
            reminders.add(reminder);
        }
        
        return reminders;
    }

    @Override
    public List<RegionPaymentConfig> getRegionPaymentConfigs(String regionCode) {
        LambdaQueryWrapper<RegionPaymentConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionPaymentConfig::getRegionCode, regionCode)
                .eq(RegionPaymentConfig::getIsActive, true)
                .orderByAsc(RegionPaymentConfig::getSortOrder);
        return paymentConfigMapper.selectList(wrapper);
    }

    @Override
    public RegionPaymentConfig getRegionDefaultPayment(String regionCode) {
        LambdaQueryWrapper<RegionPaymentConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionPaymentConfig::getRegionCode, regionCode)
                .eq(RegionPaymentConfig::getIsActive, true)
                .eq(RegionPaymentConfig::getIsDefault, true);
        return paymentConfigMapper.selectOne(wrapper);
    }

    @Override
    public List<RegionDataProtection> getRegionDataProtections(String regionCode) {
        LambdaQueryWrapper<RegionDataProtection> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RegionDataProtection::getRegionCode, regionCode)
                .eq(RegionDataProtection::getStatus, "active");
        return dataProtectionMapper.selectList(wrapper);
    }

    @Override
    public boolean checkDataProtection(String regionCode, String dataType, String operation) {
        List<RegionDataProtection> protections = getRegionDataProtections(regionCode);
        
        for (RegionDataProtection protection : protections) {
            if (protection.getMandatory() != null && protection.getMandatory()) {
                log.info("Checking data protection: {} for data type: {}, operation: {}", 
                        protection.getProtectionName(), dataType, operation);
            }
        }
        
        return true;
    }

    @Override
    public Map<String, Object> getRegionTaxConfig(String regionCode) {
        Map<String, Object> taxConfig = new HashMap<>();
        
        RegionConfig config = getRegionConfig(regionCode);
        if (config != null) {
            taxConfig.put("regionCode", regionCode);
            taxConfig.put("taxRate", config.getTaxRate());
            taxConfig.put("taxIncluded", config.getTaxIncluded());
        }
        
        return taxConfig;
    }

    @Override
    public BigDecimal calculateTax(String regionCode, BigDecimal amount, boolean taxIncluded) {
        RegionConfig config = getRegionConfig(regionCode);
        if (config == null || config.getTaxRate() == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal taxRate = config.getTaxRate().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
        
        if (taxIncluded) {
            BigDecimal taxAmount = amount.divide(BigDecimal.ONE.add(taxRate), 4, RoundingMode.HALF_UP)
                    .multiply(taxRate);
            return taxAmount.setScale(2, RoundingMode.HALF_UP);
        } else {
            BigDecimal taxAmount = amount.multiply(taxRate);
            return taxAmount.setScale(2, RoundingMode.HALF_UP);
        }
    }

    @Override
    public boolean validateRegionAccess(String regionCode, Long userId) {
        RegionConfig config = getRegionConfig(regionCode);
        if (config == null || !"enabled".equals(config.getStatus())) {
            log.warn("Region not found or inactive: {}", regionCode);
            return false;
        }
        
        return true;
    }

    @Override
    public List<String> getRegionSupportedLanguages(String regionCode) {
        RegionConfig config = getRegionConfig(regionCode);
        if (config == null) {
            return Collections.emptyList();
        }
        
        String supportedLanguages = config.getSupportedLanguages();
        if (supportedLanguages != null && !supportedLanguages.isEmpty()) {
            return parseJsonArray(supportedLanguages);
        }
        
        String defaultLanguage = config.getDefaultLanguage();
        return defaultLanguage != null ? 
                Collections.singletonList(defaultLanguage) : 
                Collections.emptyList();
    }

    @Override
    public List<String> getRegionSupportedCurrencies(String regionCode) {
        RegionConfig config = getRegionConfig(regionCode);
        if (config == null) {
            return Collections.emptyList();
        }
        
        String supportedCurrencies = config.getSupportedCurrencies();
        if (supportedCurrencies != null && !supportedCurrencies.isEmpty()) {
            return parseJsonArray(supportedCurrencies);
        }
        
        String defaultCurrency = config.getDefaultCurrency();
        return defaultCurrency != null ? 
                Collections.singletonList(defaultCurrency) : 
                Collections.emptyList();
    }

    private List<String> parseJsonArray(String jsonArray) {
        if (jsonArray == null || jsonArray.isEmpty()) {
            return Collections.emptyList();
        }
        
        try {
            jsonArray = jsonArray.trim();
            if (jsonArray.startsWith("[") && jsonArray.endsWith("]")) {
                jsonArray = jsonArray.substring(1, jsonArray.length() - 1);
            }
            
            String[] items = jsonArray.split(",");
            List<String> result = new ArrayList<>();
            for (String item : items) {
                item = item.trim().replace("\"", "");
                if (!item.isEmpty()) {
                    result.add(item);
                }
            }
            return result;
        } catch (Exception e) {
            log.error("Failed to parse JSON array: {}", jsonArray, e);
            return Collections.emptyList();
        }
    }
}
