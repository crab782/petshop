package com.petshop.service.impl.audit;

import com.petshop.dto.audit.AuditIpBlacklistQuery;
import com.petshop.entity.audit.AuditIpBlacklist;
import com.petshop.service.impl.audit.AuditIpBlacklistServiceImpl;


import com.petshop.dto.audit.AuditIpBlacklistDTO;
import com.petshop.service.audit.AuditIpBlacklistService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuditIpBlacklistServiceImpl implements AuditIpBlacklistService {

    @Override
    public List<AuditIpBlacklistDTO> pageQuery(AuditIpBlacklistQuery query) {
        return List.of();
    }

    @Override
    public Long countQuery(AuditIpBlacklistQuery query) {
        return 0;
    }

    @Override
    public void addToBlacklist(AuditIpBlacklist blacklist) {
        // TODO: implement
    }

    @Override
    public void removeFromBlacklist(Long id) {
        // TODO: implement
    }

    @Override
    public boolean isBlacklisted(String ipAddress) {
        return false;
    }

    @Override
    public void updateBlacklist(AuditIpBlacklist blacklist) {
        // TODO: implement
    }

    @Override
    public void toggleBlacklist(Long id, Boolean enabled) {
        // TODO: implement
    }
}
