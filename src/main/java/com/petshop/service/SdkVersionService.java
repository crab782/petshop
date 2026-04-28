package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.SdkVersionDTO;
import com.petshop.dto.SdkVersionRequest;
import com.petshop.entity.SdkVersion;

import java.util.List;

public interface SdkVersionService extends IService<SdkVersion> {
    SdkVersionDTO publishVersion(SdkVersionRequest request);
    SdkVersionDTO getVersionById(Long versionId);
    SdkVersionDTO getLatestVersion(String sdkLanguage);
    List<SdkVersionDTO> getVersionsByLanguage(String sdkLanguage);
    boolean incrementDownloadCount(Long versionId);
    boolean markAsLatest(String sdkLanguage, Long versionId);
}
