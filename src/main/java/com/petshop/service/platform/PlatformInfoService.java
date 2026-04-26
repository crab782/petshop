package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.platform.PlatformInfoDTO;
import com.petshop.dto.platform.PlatformInfoUpdateRequest;
import com.petshop.entity.SystemConfig;
import com.petshop.mapper.SystemConfigMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PlatformInfoService {
    @Autowired
    private SystemConfigMapper systemConfigMapper;

    public PlatformInfoDTO getPlatformInfo() {
        SystemConfig config = systemConfigMapper.selectById(1);
        
        if (config == null) {
            config = new SystemConfig();
            config.setId(1);
            systemConfigMapper.insert(config);
        }
        
        return PlatformInfoDTO.builder()
                .id(config.getId())
                .siteName(config.getSiteName())
                .logo(config.getLogo())
                .contactEmail(config.getContactEmail())
                .contactPhone(config.getContactPhone())
                .icpNumber(config.getIcpNumber())
                .siteDescription(config.getSiteDescription())
                .siteKeywords(config.getSiteKeywords())
                .footerText(config.getFooterText())
                .platformStatus("normal")
                .build();
    }

    @Transactional
    public PlatformInfoDTO updatePlatformInfo(PlatformInfoUpdateRequest request) {
        SystemConfig config = systemConfigMapper.selectById(1);
        
        if (config == null) {
            config = new SystemConfig();
            config.setId(1);
            systemConfigMapper.insert(config);
        }
        
        if (request.getSiteName() != null) {
            config.setSiteName(request.getSiteName());
        }
        if (request.getLogo() != null) {
            config.setLogo(request.getLogo());
        }
        if (request.getContactEmail() != null) {
            config.setContactEmail(request.getContactEmail());
        }
        if (request.getContactPhone() != null) {
            config.setContactPhone(request.getContactPhone());
        }
        if (request.getIcpNumber() != null) {
            config.setIcpNumber(request.getIcpNumber());
        }
        if (request.getSiteDescription() != null) {
            config.setSiteDescription(request.getSiteDescription());
        }
        if (request.getSiteKeywords() != null) {
            config.setSiteKeywords(request.getSiteKeywords());
        }
        if (request.getFooterText() != null) {
            config.setFooterText(request.getFooterText());
        }
        
        systemConfigMapper.updateById(config);
        
        return PlatformInfoDTO.builder()
                .id(config.getId())
                .siteName(config.getSiteName())
                .logo(config.getLogo())
                .contactEmail(config.getContactEmail())
                .contactPhone(config.getContactPhone())
                .icpNumber(config.getIcpNumber())
                .siteDescription(config.getSiteDescription())
                .siteKeywords(config.getSiteKeywords())
                .footerText(config.getFooterText())
                .platformStatus("normal")
                .build();
    }

    @Transactional
    public void updatePlatformStatus(String status) {
        SystemConfig config = systemConfigMapper.selectById(1);
        if (config == null) {
            config = new SystemConfig();
            config.setId(1);
            systemConfigMapper.insert(config);
        }
    }
}
