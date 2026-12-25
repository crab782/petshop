package com.petshop.service.api.impl;

import com.petshop.service.api.SdkVersionService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.api.SdkVersionDTO;
import com.petshop.entity.api.SdkVersion;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class SdkVersionServiceImpl extends ServiceImpl<BaseMapper<SdkVersion>, SdkVersion> implements SdkVersionService {

    public SdkVersionServiceImpl() { super(); }

    @Override
    public SdkVersionDTO publishVersion(String sdkName, String version, String language,
                                  String downloadUrl, String docUrl, String changelog) {
        return null;
    }

    @Override
    public SdkVersionDTO getVersionById(Integer versionId) {
        return null;
    }

    @Override
    public SdkVersionDTO getLatestVersion(String language) {
        return null;
    }

    @Override
    public List<SdkVersionDTO> getVersionsByLanguage(String language) {
        return List.of();
    }

    @Override
    public boolean incrementDownloadCount(Integer versionId) {
        return false;
    }

    @Override
    public boolean markAsLatest(String language, Integer versionId) {
        return false;
    }

    @Override
    public boolean deprecateVersion(Integer versionId) {
        return false;
    }

}