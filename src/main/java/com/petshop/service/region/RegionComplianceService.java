package com.petshop.service.region;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.RegionCompliance;
import com.petshop.entity.RegionConfig;
import com.petshop.entity.RegionDataProtection;
import com.petshop.entity.RegionPaymentConfig;

import java.util.List;
import java.util.Map;

/**
 * 地域合规服务接口
 */
public interface RegionComplianceService extends IService<RegionCompliance> {

    /**
     * 获取所有地区配置列表
     *
     * @return 地区配置列表
     */
    List<RegionConfig> getAllRegions();

    /**
     * 获取启用的地区配置列表
     *
     * @return 启用的地区配置列表
     */
    List<RegionConfig> getActiveRegions();

    /**
     * 获取地区配置
     *
     * @param regionCode 地区代码
     * @return 地区配置
     */
    RegionConfig getRegionConfig(String regionCode);

    /**
     * 更新地区配置
     *
     * @param regionConfig 地区配置
     * @return 是否更新成功
     */
    boolean updateRegionConfig(RegionConfig regionConfig);

    /**
     * 获取地区合规要求列表
     *
     * @param regionCode 地区代码
     * @return 合规要求列表
     */
    List<RegionCompliance> getRegionCompliances(String regionCode);

    /**
     * 获取地区合规要求
     *
     * @param regionCode     地区代码
     * @param complianceType 合规类型
     * @return 合规要求
     */
    RegionCompliance getRegionCompliance(String regionCode, String complianceType);

    /**
     * 检查合规性
     *
     * @param regionCode 地区代码
     * @param entityType 实体类型
     * @param entityId   实体ID
     * @return 合规检查结果
     */
    Map<String, Object> checkCompliance(String regionCode, String entityType, Long entityId);

    /**
     * 获取合规提醒列表
     *
     * @param regionCode 地区代码
     * @return 合规提醒列表
     */
    List<Map<String, Object>> getComplianceReminders(String regionCode);

    /**
     * 获取地区支付配置列表
     *
     * @param regionCode 地区代码
     * @return 支付配置列表
     */
    List<RegionPaymentConfig> getRegionPaymentConfigs(String regionCode);

    /**
     * 获取地区默认支付方式
     *
     * @param regionCode 地区代码
     * @return 支付配置
     */
    RegionPaymentConfig getRegionDefaultPayment(String regionCode);

    /**
     * 获取地区数据保护要求
     *
     * @param regionCode 地区代码
     * @return 数据保护要求列表
     */
    List<RegionDataProtection> getRegionDataProtections(String regionCode);

    /**
     * 检查数据保护合规性
     *
     * @param regionCode 地区代码
     * @param dataType   数据类型
     * @param operation  操作类型
     * @return 是否合规
     */
    boolean checkDataProtection(String regionCode, String dataType, String operation);

    /**
     * 获取地区税务配置
     *
     * @param regionCode 地区代码
     * @return 税务配置
     */
    Map<String, Object> getRegionTaxConfig(String regionCode);

    /**
     * 计算税费
     *
     * @param regionCode 地区代码
     * @param amount     金额
     * @param taxIncluded 是否含税
     * @return 税费金额
     */
    java.math.BigDecimal calculateTax(String regionCode, java.math.BigDecimal amount, boolean taxIncluded);

    /**
     * 验证地区访问权限
     *
     * @param regionCode 地区代码
     * @param userId     用户ID
     * @return 是否有权限
     */
    boolean validateRegionAccess(String regionCode, Long userId);

    /**
     * 获取地区支持的语言列表
     *
     * @param regionCode 地区代码
     * @return 语言代码列表
     */
    List<String> getRegionSupportedLanguages(String regionCode);

    /**
     * 获取地区支持的货币列表
     *
     * @param regionCode 地区代码
     * @return 货币代码列表
     */
    List<String> getRegionSupportedCurrencies(String regionCode);
}
