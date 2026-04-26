package com.petshop.service.audit;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditIpBlacklist;

import java.util.List;

/**
 * IP 黑名单服务接口
 */
public interface AuditIpBlacklistService extends IService<AuditIpBlacklist> {

    /**
     * 分页查询 IP 黑名单
     */
    List<AuditIpBlacklistDTO> pageQuery(AuditIpBlacklistQuery query);

    /**
     * 查询总数
     */
    Long countQuery(AuditIpBlacklistQuery query);

    /**
     * 添加 IP 到黑名单
     */
    void addToBlacklist(AuditIpBlacklist blacklist);

    /**
     * 从黑名单移除
     */
    void removeFromBlacklist(Long id);

    /**
     * 检查 IP 是否在黑名单中
     */
    boolean isBlacklisted(String ipAddress);

    /**
     * 更新黑名单
     */
    void updateBlacklist(AuditIpBlacklist blacklist);

    /**
     * 启用/禁用黑名单
     */
    void toggleBlacklist(Long id, Boolean enabled);
}
