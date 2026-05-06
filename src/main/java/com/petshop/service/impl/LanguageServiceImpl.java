package com.petshop.service.impl;

import com.petshop.service.impl.LanguageServiceImpl;


import com.petshop.dto.TranslationRequest;
import com.petshop.entity.LanguageConfig;
import com.petshop.service.LanguageService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class LanguageServiceImpl implements LanguageService {

    @Override
    public LanguageConfig switchLanguage(String languageCode) {
        return null;
    }

    @Override
    public List<LanguageConfig> getSupportedLanguages() {
        return List.of();
    }

    @Override
    public Map<String, Object> translateContent(TranslationRequest request) {
        return Map.of();
    }

    @Override
    public LanguageConfig getLanguageConfig(String languageCode) {
        return null;
    }

    @Override
    public LanguageConfig getDefaultLanguage() {
        return null;
    }

    @Override
    public boolean isLanguageSupported(String languageCode) {
        return false;
    }

    @Override
    public Map<String, String> getLanguageResources(String languageCode, String module) {
        return Map.of();
    }

    @Override
    public void updateUserLanguage(Long userId, String languageCode) {
        // TODO: implement
    }
}
