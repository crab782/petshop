package com.petshop.service.audit;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditRateLimitConfig;

import java.util.List;

/**
 * 限流配置服务接口
 */
public interface AuditRateLimitConfigService extends IService<AuditRateLimitConfig> {

    /**
     * 分页查询限流配置
     */
    List<AuditRateLimitConfigDTO> pageQuery(AuditRateLimitConfigQuery query);

    /**
     * 查询总数
     */
    Long countQuery(AuditRateLimitConfigQuery query);

    /**
     * 创建限流配置
     */
    void createConfig(AuditRateLimitConfig config);

    /**
     * 更新限流配置
     */
    void updateConfig(AuditRateLimitConfig config);

    /**
     * 删除限流配置
     */
    void deleteConfig(Long id);

    /**
     * 启用/禁用限流配置
     */
    void toggleConfig(Long id, Boolean enabled);

    /**
     * 获取所有启用的限流配置
     */
    List<AuditRateLimitConfig> getEnabledConfigs();
}
