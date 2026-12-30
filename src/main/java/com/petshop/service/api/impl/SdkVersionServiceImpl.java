package com.petshop.service.api.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.api.SdkVersionDTO;
import com.petshop.entity.api.SdkVersion;
import com.petshop.mapper.api.SdkVersionMapper;
import com.petshop.service.api.SdkVersionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SdkVersionServiceImpl extends ServiceImpl<SdkVersionMapper, SdkVersion> implements SdkVersionService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public SdkVersionDTO publishVersion(String sdkName, String version, String language,
                                        String downloadUrl, String docUrl, String changelog) {
        SdkVersion entity = new SdkVersion();
        entity.setSdkName(sdkName);
        entity.setVersion(version);
        entity.setLanguage(language);
        entity.setDownloadUrl(downloadUrl);
        entity.setDocUrl(docUrl);
        entity.setChangelog(changelog);
        entity.setIsLatest(false);
        entity.setEnabled(true);
        entity.setDownloadCount(0);
        entity.setReleasedAt(LocalDateTime.now());
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        baseMapper.insert(entity);
        return toDTO(entity);
    }

    @Override
    public SdkVersionDTO getVersionById(Integer versionId) {
        SdkVersion entity = baseMapper.selectById(versionId);
        return entity == null ? null : toDTO(entity);
    }

    @Override
    public SdkVersionDTO getLatestVersion(String language) {
        LambdaQueryWrapper<SdkVersion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SdkVersion::getLanguage, language)
                .eq(SdkVersion::getEnabled, true)
                .orderByDesc(SdkVersion::getIsLatest)
                .orderByDesc(SdkVersion::getReleasedAt)
                .orderByDesc(SdkVersion::getCreatedAt)
                .last("LIMIT 1");
        SdkVersion entity = baseMapper.selectOne(wrapper);
        return entity == null ? null : toDTO(entity);
    }

    @Override
    public List<SdkVersionDTO> getVersionsByLanguage(String language) {
        LambdaQueryWrapper<SdkVersion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SdkVersion::getLanguage, language)
                .orderByDesc(SdkVersion::getIsLatest)
                .orderByDesc(SdkVersion::getReleasedAt)
                .orderByDesc(SdkVersion::getCreatedAt);
        return baseMapper.selectList(wrapper).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean incrementDownloadCount(Integer versionId) {
        SdkVersion entity = baseMapper.selectById(versionId);
        if (entity == null) {
            return false;
        }
        int current = entity.getDownloadCount() == null ? 0 : entity.getDownloadCount();
        entity.setDownloadCount(current + 1);
        entity.setUpdatedAt(LocalDateTime.now());
        return baseMapper.updateById(entity) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAsLatest(String language, Integer versionId) {
        SdkVersion target = baseMapper.selectById(versionId);
        if (target == null) {
            return false;
        }
        LambdaQueryWrapper<SdkVersion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SdkVersion::getLanguage, language);
        List<SdkVersion> versions = baseMapper.selectList(wrapper);
        for (SdkVersion version : versions) {
            boolean shouldBeLatest = version.getId().equals(versionId);
            if (!Boolean.valueOf(shouldBeLatest).equals(version.getIsLatest())) {
                version.setIsLatest(shouldBeLatest);
                version.setUpdatedAt(LocalDateTime.now());
                baseMapper.updateById(version);
            }
        }
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deprecateVersion(Integer versionId) {
        SdkVersion entity = baseMapper.selectById(versionId);
        if (entity == null) {
            return false;
        }
        entity.setEnabled(false);
        entity.setIsLatest(false);
        entity.setUpdatedAt(LocalDateTime.now());
        return baseMapper.updateById(entity) > 0;
    }

    private SdkVersionDTO toDTO(SdkVersion entity) {
        SdkVersionDTO dto = new SdkVersionDTO();
        dto.setId(entity.getId());
        dto.setSdkName(entity.getSdkName());
        dto.setVersion(entity.getVersion());
        dto.setLanguage(entity.getLanguage());
        dto.setDownloadUrl(entity.getDownloadUrl());
        dto.setDocUrl(entity.getDocUrl());
        dto.setChangelog(entity.getChangelog());
        dto.setIsLatest(entity.getIsLatest());
        dto.setEnabled(entity.getEnabled());
        dto.setDownloadCount(entity.getDownloadCount());
        dto.setReleasedAt(entity.getReleasedAt());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
