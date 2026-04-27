package com.petshop.service.i18n;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.I18nContent;
import com.petshop.entity.I18nLanguage;
import com.petshop.entity.I18nTranslationMemory;

import java.util.List;
import java.util.Map;

/**
 * 多语言服务接口
 */
public interface I18nService extends IService<I18nContent> {

    /**
     * 获取所有支持的语言列表
     *
     * @return 语言列表
     */
    List<I18nLanguage> getSupportedLanguages();

    /**
     * 获取默认语言
     *
     * @return 默认语言
     */
    I18nLanguage getDefaultLanguage();

    /**
     * 切换语言
     *
     * @param languageCode 语言代码
     * @return 是否切换成功
     */
    boolean switchLanguage(String languageCode);

    /**
     * 获取多语言内容
     *
     * @param entityType 实体类型
     * @param entityId   实体ID
     * @param fieldName  字段名称
     * @param languageCode 语言代码
     * @return 多语言内容
     */
    String getContent(String entityType, Long entityId, String fieldName, String languageCode);

    /**
     * 获取实体的所有多语言内容
     *
     * @param entityType 实体类型
     * @param entityId   实体ID
     * @param languageCode 语言代码
     * @return 多语言内容Map
     */
    Map<String, String> getEntityContent(String entityType, Long entityId, String languageCode);

    /**
     * 保存多语言内容
     *
     * @param entityType 实体类型
     * @param entityId   实体ID
     * @param fieldName  字段名称
     * @param languageCode 语言代码
     * @param content    内容
     * @return 是否保存成功
     */
    boolean saveContent(String entityType, Long entityId, String fieldName, String languageCode, String content);

    /**
     * 批量保存多语言内容
     *
     * @param entityType 实体类型
     * @param entityId   实体ID
     * @param contents   内容Map（fieldName -> content）
     * @param languageCode 语言代码
     * @return 是否保存成功
     */
    boolean batchSaveContent(String entityType, Long entityId, Map<String, String> contents, String languageCode);

    /**
     * 翻译内容
     *
     * @param text           原文
     * @param sourceLanguage 源语言
     * @param targetLanguage 目标语言
     * @return 翻译结果
     */
    String translate(String text, String sourceLanguage, String targetLanguage);

    /**
     * 从翻译记忆库查找翻译
     *
     * @param sourceText     源文本
     * @param sourceLanguage 源语言
     * @param targetLanguage 目标语言
     * @return 翻译结果
     */
    String findFromMemory(String sourceText, String sourceLanguage, String targetLanguage);

    /**
     * 保存到翻译记忆库
     *
     * @param sourceText     源文本
     * @param targetText     目标文本
     * @param sourceLanguage 源语言
     * @param targetLanguage 目标语言
     * @param contentType    内容类型
     * @return 是否保存成功
     */
    boolean saveToMemory(String sourceText, String targetText, String sourceLanguage, String targetLanguage, String contentType);

    /**
     * 删除实体的所有多语言内容
     *
     * @param entityType 实体类型
     * @param entityId   实体ID
     * @return 是否删除成功
     */
    boolean deleteEntityContent(String entityType, Long entityId);

    /**
     * 获取语言配置
     *
     * @param languageCode 语言代码
     * @return 语言配置
     */
    I18nLanguage getLanguageConfig(String languageCode);
}
