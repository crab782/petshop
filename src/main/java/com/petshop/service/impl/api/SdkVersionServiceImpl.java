package com.petshop.service.impl.api;

import com.petshop.service.impl.SdkVersionServiceImpl;


import com.petshop.dto.SdkVersionDTO;
import com.petshop.service.SdkVersionService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SdkVersionServiceImpl implements SdkVersionService {

    @Override
    public SdkVersionDTO publishVersion(String sdkName, String version, String language, String downloadUrl, String docUrl, String changelog) {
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
