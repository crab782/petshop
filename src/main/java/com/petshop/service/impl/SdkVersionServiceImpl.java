package com.petshop.service.impl;

import com.petshop.service.impl.SdkVersionServiceImpl;


import com.petshop.dto.SdkVersionDTO;
import com.petshop.dto.SdkVersionRequest;
import com.petshop.service.SdkVersionService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SdkVersionServiceImpl implements SdkVersionService {

    @Override
    public SdkVersionDTO publishVersion(SdkVersionRequest request) {
        return null;
    }

    @Override
    public SdkVersionDTO getVersionById(Long versionId) {
        return null;
    }

    @Override
    public SdkVersionDTO getLatestVersion(String sdkLanguage) {
        return null;
    }

    @Override
    public List<SdkVersionDTO> getVersionsByLanguage(String sdkLanguage) {
        return List.of();
    }

    @Override
    public boolean incrementDownloadCount(Long versionId) {
        return false;
    }

    @Override
    public boolean markAsLatest(String sdkLanguage, Long versionId) {
        return false;
    }
}
