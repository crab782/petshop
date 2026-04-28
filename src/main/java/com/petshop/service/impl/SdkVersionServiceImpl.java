package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.SdkVersionDTO;
import com.petshop.dto.SdkVersionRequest;
import com.petshop.entity.SdkVersion;
import com.petshop.mapper.SdkVersionMapper;
import com.petshop.service.SdkVersionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class SdkVersionServiceImpl extends ServiceImpl<SdkVersionMapper, SdkVersion> implements SdkVersionService {

    private static final String STATUS_ACTIVE = "active";
    private static final String STATUS_DEPRECATED = "deprecated";

    @Override
    @Transactional
    public SdkVersionDTO publishVersion(SdkVersionRequest request) {
        SdkVersion sdkVersion = new SdkVersion();
        BeanUtils.copyProperties(request, sdkVersion);
        
        sdkVersion.setIsLatest(false);
        sdkVersion.setDownloadCount(0);
        sdkVersion.setCreatedAt(LocalDateTime.now());
        sdkVersion.setUpdatedAt(LocalDateTime.now());
        
        if (sdkVersion.getStatus() == null) {
            sdkVersion.setStatus(STATUS_ACTIVE);
        }
        
        this.save(sdkVersion);
        log.info("发布SDK版本成功，版本ID：{}，SDK名称：{}，版本号：{}", 
                sdkVersion.getId(), sdkVersion.getSdkName(), sdkVersion.getVersionNumber());
        
        return convertToDTO(sdkVersion);
    }

    @Override
    public SdkVersionDTO getVersionById(Long versionId) {
        SdkVersion sdkVersion = this.getById(versionId);
        if (sdkVersion == null) {
            return null;
        }
        return convertToDTO(sdkVersion);
    }

    @Override
    public SdkVersionDTO getLatestVersion(String sdkLanguage) {
        LambdaQueryWrapper<SdkVersion> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(SdkVersion::getSdkLanguage, sdkLanguage)
                .eq(SdkVersion::getIsLatest, true)
                .eq(SdkVersion::getStatus, STATUS_ACTIVE)
                .orderByDesc(SdkVersion::getCreatedAt)
                .last("LIMIT 1");
        
        SdkVersion sdkVersion = this.getOne(queryWrapper);
        if (sdkVersion == null) {
            LambdaQueryWrapper<SdkVersion> fallbackWrapper = new LambdaQueryWrapper<>();
            fallbackWrapper.eq(SdkVersion::getSdkLanguage, sdkLanguage)
                    .eq(SdkVersion::getStatus, STATUS_ACTIVE)
                    .orderByDesc(SdkVersion::getVersionCode)
                    .last("LIMIT 1");
            sdkVersion = this.getOne(fallbackWrapper);
        }
        
        if (sdkVersion == null) {
            return null;
        }
        return convertToDTO(sdkVersion);
    }

    @Override
    public List<SdkVersionDTO> getVersionsByLanguage(String sdkLanguage) {
        LambdaQueryWrapper<SdkVersion> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(SdkVersion::getSdkLanguage, sdkLanguage)
                .orderByDesc(SdkVersion::getIsLatest)
                .orderByDesc(SdkVersion::getVersionCode);
        
        List<SdkVersion> versions = this.list(queryWrapper);
        return versions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public boolean incrementDownloadCount(Long versionId) {
        SdkVersion sdkVersion = this.getById(versionId);
        if (sdkVersion == null) {
            return false;
        }
        
        LambdaUpdateWrapper<SdkVersion> updateWrapper = new LambdaUpdateWrapper<>();
        updateWrapper.eq(SdkVersion::getId, versionId)
                .setSql("download_count = download_count + 1")
                .set(SdkVersion::getUpdatedAt, LocalDateTime.now());
        
        boolean result = this.update(updateWrapper);
        if (result) {
            log.info("SDK版本下载次数+1，版本ID：{}", versionId);
        }
        return result;
    }

    @Override
    @Transactional
    public boolean markAsLatest(String sdkLanguage, Long versionId) {
        SdkVersion sdkVersion = this.getById(versionId);
        if (sdkVersion == null) {
            log.warn("SDK版本不存在，版本ID：{}", versionId);
            return false;
        }
        
        if (!sdkLanguage.equals(sdkVersion.getSdkLanguage())) {
            log.warn("SDK语言不匹配，期望：{}，实际：{}", sdkLanguage, sdkVersion.getSdkLanguage());
            return false;
        }
        
        LambdaUpdateWrapper<SdkVersion> clearWrapper = new LambdaUpdateWrapper<>();
        clearWrapper.eq(SdkVersion::getSdkLanguage, sdkLanguage)
                .set(SdkVersion::getIsLatest, false)
                .set(SdkVersion::getUpdatedAt, LocalDateTime.now());
        this.update(clearWrapper);
        
        LambdaUpdateWrapper<SdkVersion> setWrapper = new LambdaUpdateWrapper<>();
        setWrapper.eq(SdkVersion::getId, versionId)
                .set(SdkVersion::getIsLatest, true)
                .set(SdkVersion::getUpdatedAt, LocalDateTime.now());
        boolean result = this.update(setWrapper);
        
        if (result) {
            log.info("标记SDK版本为最新版本成功，语言：{}，版本ID：{}", sdkLanguage, versionId);
        }
        return result;
    }

    private SdkVersionDTO convertToDTO(SdkVersion sdkVersion) {
        SdkVersionDTO dto = new SdkVersionDTO();
        BeanUtils.copyProperties(sdkVersion, dto);
        return dto;
    }
}
