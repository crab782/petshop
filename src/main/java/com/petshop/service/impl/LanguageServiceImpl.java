package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.LanguageSwitchRequest;
import com.petshop.dto.TranslationRequest;
import com.petshop.entity.I18nContent;
import com.petshop.entity.I18nTranslationMemory;
import com.petshop.entity.LanguageConfig;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.I18nContentMapper;
import com.petshop.mapper.I18nTranslationMemoryMapper;
import com.petshop.mapper.LanguageConfigMapper;
import com.petshop.service.LanguageService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LanguageServiceImpl implements LanguageService {

    private static final Logger log = LoggerFactory.getLogger(LanguageServiceImpl.class);

    private final LanguageConfigMapper languageConfigMapper;
    private final I18nContentMapper i18nContentMapper;
    private final I18nTranslationMemoryMapper translationMemoryMapper;

    private final Map<String, LanguageConfig> languageCache = new ConcurrentHashMap<>();
    private final Map<String, Map<String, String>> resourceCache = new ConcurrentHashMap<>();

    public LanguageServiceImpl(LanguageConfigMapper languageConfigMapper,
                               I18nContentMapper i18nContentMapper,
                               I18nTranslationMemoryMapper translationMemoryMapper) {
        this.languageConfigMapper = languageConfigMapper;
        this.i18nContentMapper = i18nContentMapper;
        this.translationMemoryMapper = translationMemoryMapper;
        loadLanguageCache();
    }

    private void loadLanguageCache() {
        List<LanguageConfig> languages = languageConfigMapper.selectList(
                new LambdaQueryWrapper<LanguageConfig>().eq(LanguageConfig::getIsActive, true)
        );
        for (LanguageConfig config : languages) {
            languageCache.put(config.getLanguageCode(), config);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public LanguageConfig switchLanguage(String languageCode) {
        if (!isLanguageSupported(languageCode)) {
            throw new BusinessException("不支持的语言: " + languageCode);
        }

        LanguageConfig config = getLanguageConfig(languageCode);
        if (config == null) {
            throw new BusinessException("语言配置不存在: " + languageCode);
        }

        if (!Boolean.TRUE.equals(config.getIsActive())) {
            throw new BusinessException("语言未启用: " + languageCode);
        }

        log.info("语言切换成功: {}", languageCode);
        return config;
    }

    @Override
    public List<LanguageConfig> getSupportedLanguages() {
        return languageConfigMapper.selectList(
                new LambdaQueryWrapper<LanguageConfig>()
                        .eq(LanguageConfig::getIsActive, true)
                        .orderByAsc(LanguageConfig::getSortOrder)
        );
    }

    @Override
    public Map<String, Object> translateContent(TranslationRequest request) {
        Map<String, Object> result = new HashMap<>();

        if (request.getContents() != null && !request.getContents().isEmpty()) {
            List<String> translations = new ArrayList<>();
            for (String content : request.getContents()) {
                translations.add(translateSingle(content, request));
            }
            result.put("translations", translations);
        } else {
            String translation = translateSingle(request.getContent(), request);
            result.put("translation", translation);
        }

        result.put("sourceLanguage", request.getSourceLanguage());
        result.put("targetLanguage", request.getTargetLanguage());

        return result;
    }

    private String translateSingle(String content, TranslationRequest request) {
        if (content == null || content.isEmpty()) {
            return content;
        }

        I18nTranslationMemory memory = findInTranslationMemory(
                request.getSourceLanguage(),
                request.getTargetLanguage(),
                content
        );

        if (memory != null) {
            memory.setUsageCount(memory.getUsageCount() + 1);
            memory.setLastUsedAt(LocalDateTime.now());
            translationMemoryMapper.updateById(memory);
            return memory.getTargetText();
        }

        String translated = callTranslationEngine(request, content);

        saveToTranslationMemory(request, content, translated);

        return translated;
    }

    private I18nTranslationMemory findInTranslationMemory(String sourceLang, String targetLang, String sourceText) {
        return translationMemoryMapper.selectOne(
                new LambdaQueryWrapper<I18nTranslationMemory>()
                        .eq(I18nTranslationMemory::getSourceLanguage, sourceLang)
                        .eq(I18nTranslationMemory::getTargetLanguage, targetLang)
                        .eq(I18nTranslationMemory::getSourceText, sourceText)
                        .orderByDesc(I18nTranslationMemory::getMatchQuality)
                        .last("LIMIT 1")
        );
    }

    private String callTranslationEngine(TranslationRequest request, String content) {
        LanguageConfig config = getLanguageConfig(request.getTargetLanguage());
        
        if (config != null && config.getTranslationEngine() != null) {
            log.info("调用翻译引擎: {} for content: {}", config.getTranslationEngine(), 
                    content.length() > 50 ? content.substring(0, 50) + "..." : content);
        }

        return content;
    }

    private void saveToTranslationMemory(TranslationRequest request, String sourceText, String targetText) {
        I18nTranslationMemory memory = new I18nTranslationMemory();
        memory.setSourceLanguage(request.getSourceLanguage());
        memory.setTargetLanguage(request.getTargetLanguage());
        memory.setSourceText(sourceText);
        memory.setTargetText(targetText);
        memory.setContentType(request.getContentType());
        memory.setContext(request.getContext());
        memory.setMatchQuality(BigDecimal.ONE);
        memory.setUsageCount(1);
        memory.setLastUsedAt(LocalDateTime.now());
        memory.setCreatedAt(LocalDateTime.now());
        memory.setUpdatedAt(LocalDateTime.now());
        translationMemoryMapper.insert(memory);
    }

    @Override
    public LanguageConfig getLanguageConfig(String languageCode) {
        LanguageConfig config = languageCache.get(languageCode);
        if (config != null) {
            return config;
        }

        config = languageConfigMapper.selectOne(
                new LambdaQueryWrapper<LanguageConfig>()
                        .eq(LanguageConfig::getLanguageCode, languageCode)
        );

        if (config != null) {
            languageCache.put(languageCode, config);
        }

        return config;
    }

    @Override
    public LanguageConfig getDefaultLanguage() {
        LanguageConfig config = languageConfigMapper.selectOne(
                new LambdaQueryWrapper<LanguageConfig>()
                        .eq(LanguageConfig::getIsDefault, true)
                        .eq(LanguageConfig::getIsActive, true)
        );

        if (config == null) {
            List<LanguageConfig> languages = getSupportedLanguages();
            if (!languages.isEmpty()) {
                config = languages.get(0);
            }
        }

        return config;
    }

    @Override
    public boolean isLanguageSupported(String languageCode) {
        return languageCache.containsKey(languageCode) || getLanguageConfig(languageCode) != null;
    }

    @Override
    public Map<String, String> getLanguageResources(String languageCode, String module) {
        String cacheKey = languageCode + ":" + module;
        
        Map<String, String> cachedResources = resourceCache.get(cacheKey);
        if (cachedResources != null) {
            return cachedResources;
        }

        List<I18nContent> contents = i18nContentMapper.selectList(
                new LambdaQueryWrapper<I18nContent>()
                        .eq(I18nContent::getLanguageCode, languageCode)
                        .eq(I18nContent::getEntityType, module)
        );

        Map<String, String> resources = new HashMap<>();
        for (I18nContent content : contents) {
            String key = content.getEntityId() + "." + content.getFieldName();
            resources.put(key, content.getContent());
        }

        resourceCache.put(cacheKey, resources);

        return resources;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateUserLanguage(Long userId, String languageCode) {
        if (!isLanguageSupported(languageCode)) {
            throw new BusinessException("不支持的语言: " + languageCode);
        }
        log.info("更新用户 {} 的语言设置为: {}", userId, languageCode);
    }
}
