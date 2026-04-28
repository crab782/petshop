package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.SdkVersionDTO;
import com.petshop.entity.api.SdkVersion;
import com.petshop.mapper.api.SdkVersionMapper;
import com.petshop.service.api.SdkVersionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * SDK 版本服务实现类
 */
@Slf4j
@Service
public class SdkVersionServiceImpl extends ServiceImpl<SdkVersionMapper, SdkVersion> implements SdkVersionService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public SdkVersionDTO publishVersion(String sdkName, String version, String language,
                                         String downloadUrl, String docUrl, String changelog) {
        SdkVersion sdkVersion = new SdkVersion();
        sdkVersion.setSdkName(sdkName);
        sdkVersion.setVersion(version);
        sdkVersion.setLanguage(language);
        sdkVersion.setDownloadUrl(downloadUrl);
        sdkVersion.setDocUrl(docUrl);
        sdkVersion.setChangelog(changelog);
        sdkVersion.setIsLatest(false);
        sdkVersion.setEnabled(true);
        sdkVersion.setReleasedAt(LocalDateTime.now());
        sdkVersion.setCreatedAt(LocalDateTime.now());
        sdkVersion.setUpdatedAt(LocalDateTime.now());

        this.save(sdkVersion);
        log.info("发布 SDK 版本成功，版本 ID: {}, SDK 名称：{}, 版本号：{}", sdkVersion.getId(), sdkName, version);

        return convertToDTO(sdkVersion);
    }

    @Override
    public SdkVersionDTO getVersionById(Integer versionId) {
        SdkVersion sdkVersion = this.getById(versionId);
        if (sdkVersion == null) {
            return null;
        }
        return convertToDTO(sdkVersion);
    }

    @Override
    public SdkVersionDTO getLatestVersion(String language) {
        LambdaQueryWrapper<SdkVersion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SdkVersion::getLanguage, language)
                .eq(SdkVersion::getIsLatest, true)
                .eq(SdkVersion::getEnabled, true)
                .orderByDesc(SdkVersion::getReleasedAt)
                .last("LIMIT 1");

        SdkVersion sdkVersion = this.getOne(wrapper);
        if (sdkVersion == null) {
            wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(SdkVersion::getLanguage, language)
                    .eq(SdkVersion::getEnabled, true)
                    .orderByDesc(SdkVersion::getReleasedAt)
                    .last("LIMIT 1");
            sdkVersion = this.getOne(wrapper);
        }

        if (sdkVersion == null) {
            return null;
        }
        return convertToDTO(sdkVersion);
    }

    @Override
    public List<SdkVersionDTO> getVersionsByLanguage(String language) {
        LambdaQueryWrapper<SdkVersion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SdkVersion::getLanguage, language)
                .eq(SdkVersion::getEnabled, true)
                .orderByDesc(SdkVersion::getIsLatest)
                .orderByDesc(SdkVersion::getReleasedAt);

        List<SdkVersion> versions = this.list(wrapper);
        return versions.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean incrementDownloadCount(Integer versionId) {
        LambdaUpdateWrapper<SdkVersion> wrapper = new LambdaUpdateWrapper<>();
        wrapper.eq(SdkVersion::getId, versionId)
                .setSql("download_count = download_count + 1")
                .set(SdkVersion::getUpdatedAt, LocalDateTime.now());

        boolean result = this.update(wrapper);
        if (result) {
            log.info("SDK 版本下载次数 +1，版本 ID: {}", versionId);
        }
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAsLatest(String language, Integer versionId) {
        SdkVersion sdkVersion = this.getById(versionId);
        if (sdkVersion == null) {
            log.warn("SDK 版本不存在，版本 ID: {}", versionId);
            return false;
        }

        if (!language.equals(sdkVersion.getLanguage())) {
            log.warn("SDK 语言不匹配，期望：{}, 实际：{}", language, sdkVersion.getLanguage());
            return false;
        }

        LambdaUpdateWrapper<SdkVersion> clearWrapper = new LambdaUpdateWrapper<>();
        clearWrapper.eq(SdkVersion::getLanguage, language)
                .set(SdkVersion::getIsLatest, false)
                .set(SdkVersion::getUpdatedAt, LocalDateTime.now());
        this.update(clearWrapper);

        LambdaUpdateWrapper<SdkVersion> setWrapper = new LambdaUpdateWrapper<>();
        setWrapper.eq(SdkVersion::getId, versionId)
                .set(SdkVersion::getIsLatest, true)
                .set(SdkVersion::getUpdatedAt, LocalDateTime.now());

        boolean result = this.update(setWrapper);
        if (result) {
            log.info("标记 SDK 版本为最新版本成功，语言：{}, 版本 ID: {}", language, versionId);
        }
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deprecateVersion(Integer versionId) {
        SdkVersion sdkVersion = this.getById(versionId);
        if (sdkVersion == null) {
            return false;
        }

        sdkVersion.setEnabled(false);
        sdkVersion.setUpdatedAt(LocalDateTime.now());
        this.updateById(sdkVersion);
        log.info("弃用 SDK 版本成功，版本 ID: {}", versionId);
        return true;
    }

    private SdkVersionDTO convertToDTO(SdkVersion sdkVersion) {
        SdkVersionDTO dto = new SdkVersionDTO();
        dto.setId(sdkVersion.getId());
        dto.setSdkName(sdkVersion.getSdkName());
        dto.setVersion(sdkVersion.getVersion());
        dto.setLanguage(sdkVersion.getLanguage());
        dto.setDownloadUrl(sdkVersion.getDownloadUrl());
        dto.setDocUrl(sdkVersion.getDocUrl());
        dto.setChangelog(sdkVersion.getChangelog());
        dto.setIsLatest(sdkVersion.getIsLatest());
        dto.setEnabled(sdkVersion.getEnabled());
        dto.setReleasedAt(sdkVersion.getReleasedAt());
        dto.setCreatedAt(sdkVersion.getCreatedAt());
        dto.setUpdatedAt(sdkVersion.getUpdatedAt());
        return dto;
    }
}
