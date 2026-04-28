package com.petshop.service;

import com.petshop.dto.LanguageSwitchRequest;
import com.petshop.dto.TranslationRequest;
import com.petshop.entity.LanguageConfig;

import java.util.List;
import java.util.Map;

public interface LanguageService {

    LanguageConfig switchLanguage(String languageCode);

    List<LanguageConfig> getSupportedLanguages();

    Map<String, Object> translateContent(TranslationRequest request);

    LanguageConfig getLanguageConfig(String languageCode);

    LanguageConfig getDefaultLanguage();

    boolean isLanguageSupported(String languageCode);

    Map<String, String> getLanguageResources(String languageCode, String module);

    void updateUserLanguage(Long userId, String languageCode);
}
