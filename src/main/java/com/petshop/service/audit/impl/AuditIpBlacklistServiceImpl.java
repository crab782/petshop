package com.petshop.service.audit.impl;

import com.petshop.service.audit.AuditIpBlacklistService;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.audit.*;
import com.petshop.entity.audit.AuditIpBlacklist;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class AuditIpBlacklistServiceImpl extends ServiceImpl<BaseMapper<AuditIpBlacklist>, AuditIpBlacklist> implements AuditIpBlacklistService {

    public AuditIpBlacklistServiceImpl() { super(); }

    @Override
    public List<AuditIpBlacklistDTO> pageQuery(AuditIpBlacklistQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditIpBlacklistQuery query) {
        return 0L;
    }

    @Override
    public void addToBlacklist(AuditIpBlacklist blacklist) {
        // TODO
    }

    @Override
    public void removeFromBlacklist(Long id) {
        // TODO
    }

    @Override
    public boolean isBlacklisted(String ipAddress) {
        return false;
    }

    @Override
    public void updateBlacklist(AuditIpBlacklist blacklist) {
        // TODO
    }

    @Override
    public void toggleBlacklist(Long id, Boolean enabled) {
        // TODO
    }

}