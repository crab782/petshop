package com.petshop.service.i18n.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.I18nContent;
import com.petshop.entity.I18nLanguage;
import com.petshop.entity.I18nTranslationMemory;
import com.petshop.mapper.I18nContentMapper;
import com.petshop.mapper.I18nLanguageMapper;
import com.petshop.mapper.I18nTranslationMemoryMapper;
import com.petshop.service.i18n.I18nService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 多语言服务实现类
 */
@Slf4j
@Service
@Transactional(rollbackFor = Exception.class)
public class I18nServiceImpl extends ServiceImpl<I18nContentMapper, I18nContent> implements I18nService {

    @Resource
    private I18nLanguageMapper languageMapper;

    @Resource
    private I18nTranslationMemoryMapper translationMemoryMapper;

    @Override
    public List<I18nLanguage> getSupportedLanguages() {
        LambdaQueryWrapper<I18nLanguage> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nLanguage::getIsActive, true)
                .orderByAsc(I18nLanguage::getSortOrder);
        return languageMapper.selectList(wrapper);
    }

    @Override
    public I18nLanguage getDefaultLanguage() {
        LambdaQueryWrapper<I18nLanguage> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nLanguage::getIsDefault, true)
                .eq(I18nLanguage::getIsActive, true);
        return languageMapper.selectOne(wrapper);
    }

    @Override
    public boolean switchLanguage(String languageCode) {
        I18nLanguage language = getLanguageConfig(languageCode);
        if (language == null || !language.getIsActive()) {
            log.error("Language not found or inactive: {}", languageCode);
            return false;
        }
        return true;
    }

    @Override
    public String getContent(String entityType, Long entityId, String fieldName, String languageCode) {
        LambdaQueryWrapper<I18nContent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nContent::getEntityType, entityType)
                .eq(I18nContent::getEntityId, entityId)
                .eq(I18nContent::getFieldName, fieldName)
                .eq(I18nContent::getLanguageCode, languageCode);
        I18nContent content = baseMapper.selectOne(wrapper);
        return content != null ? content.getContent() : null;
    }

    @Override
    public Map<String, String> getEntityContent(String entityType, Long entityId, String languageCode) {
        LambdaQueryWrapper<I18nContent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nContent::getEntityType, entityType)
                .eq(I18nContent::getEntityId, entityId)
                .eq(I18nContent::getLanguageCode, languageCode);
        List<I18nContent> contents = baseMapper.selectList(wrapper);
        
        Map<String, String> result = new HashMap<>();
        for (I18nContent content : contents) {
            result.put(content.getFieldName(), content.getContent());
        }
        return result;
    }

    @Override
    public boolean saveContent(String entityType, Long entityId, String fieldName, String languageCode, String content) {
        LambdaQueryWrapper<I18nContent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nContent::getEntityType, entityType)
                .eq(I18nContent::getEntityId, entityId)
                .eq(I18nContent::getFieldName, fieldName)
                .eq(I18nContent::getLanguageCode, languageCode);
        
        I18nContent existingContent = baseMapper.selectOne(wrapper);
        
        if (existingContent != null) {
            existingContent.setContent(content);
            existingContent.setUpdatedAt(LocalDateTime.now());
            return baseMapper.updateById(existingContent) > 0;
        } else {
            I18nContent newContent = new I18nContent();
            newContent.setEntityType(entityType);
            newContent.setEntityId(entityId);
            newContent.setFieldName(fieldName);
            newContent.setLanguageCode(languageCode);
            newContent.setContent(content);
            newContent.setCreatedAt(LocalDateTime.now());
            newContent.setUpdatedAt(LocalDateTime.now());
            return baseMapper.insert(newContent) > 0;
        }
    }

    @Override
    public boolean batchSaveContent(String entityType, Long entityId, Map<String, String> contents, String languageCode) {
        for (Map.Entry<String, String> entry : contents.entrySet()) {
            if (!saveContent(entityType, entityId, entry.getKey(), languageCode, entry.getValue())) {
                return false;
            }
        }
        return true;
    }

    @Override
    public String translate(String text, String sourceLanguage, String targetLanguage) {
        String memoryTranslation = findFromMemory(text, sourceLanguage, targetLanguage);
        if (memoryTranslation != null) {
            return memoryTranslation;
        }
        
        log.info("Translation not found in memory, source: {}, target: {}, text: {}", 
                sourceLanguage, targetLanguage, text);
        return text;
    }

    @Override
    public String findFromMemory(String sourceText, String sourceLanguage, String targetLanguage) {
        LambdaQueryWrapper<I18nTranslationMemory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nTranslationMemory::getSourceText, sourceText)
                .eq(I18nTranslationMemory::getSourceLanguage, sourceLanguage)
                .eq(I18nTranslationMemory::getTargetLanguage, targetLanguage)
                .orderByDesc(I18nTranslationMemory::getMatchQuality)
                .last("LIMIT 1");
        
        I18nTranslationMemory memory = translationMemoryMapper.selectOne(wrapper);
        
        if (memory != null) {
            memory.setUsageCount(memory.getUsageCount() + 1);
            memory.setLastUsedAt(LocalDateTime.now());
            translationMemoryMapper.updateById(memory);
            return memory.getTargetText();
        }
        
        return null;
    }

    @Override
    public boolean saveToMemory(String sourceText, String targetText, String sourceLanguage, 
                                 String targetLanguage, String contentType) {
        I18nTranslationMemory memory = new I18nTranslationMemory();
        memory.setSourceText(sourceText);
        memory.setTargetText(targetText);
        memory.setSourceLanguage(sourceLanguage);
        memory.setTargetLanguage(targetLanguage);
        memory.setContentType(contentType);
        memory.setUsageCount(0);
        memory.setCreatedAt(LocalDateTime.now());
        memory.setUpdatedAt(LocalDateTime.now());
        
        return translationMemoryMapper.insert(memory) > 0;
    }

    @Override
    public boolean deleteEntityContent(String entityType, Long entityId) {
        LambdaQueryWrapper<I18nContent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nContent::getEntityType, entityType)
                .eq(I18nContent::getEntityId, entityId);
        return baseMapper.delete(wrapper) >= 0;
    }

    @Override
    public I18nLanguage getLanguageConfig(String languageCode) {
        LambdaQueryWrapper<I18nLanguage> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(I18nLanguage::getLanguageCode, languageCode);
        return languageMapper.selectOne(wrapper);
    }
}
