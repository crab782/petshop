package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.SensitiveWordDTO;
import com.petshop.dto.risk.SensitiveWordRequest;
import com.petshop.entity.risk.RiskSensitiveWord;

import java.util.List;
import java.util.Map;

/**
 * 敏感词服务接口
 * 负责敏感词库管理、敏感词检测、敏感词过滤等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
public interface SensitiveWordService {

    /**
     * 创建敏感词
     *
     * @param request 创建请求
     * @return 敏感词实体
     */
    RiskSensitiveWord create(SensitiveWordRequest.CreateRequest request);

    /**
     * 更新敏感词
     *
     * @param request 更新请求
     * @return 敏感词实体
     */
    RiskSensitiveWord update(SensitiveWordRequest.UpdateRequest request);

    /**
     * 删除敏感词
     *
     * @param id 敏感词 ID
     */
    void delete(Long id);

    /**
     * 批量导入敏感词
     *
     * @param request 批量导入请求
     */
    void batchImport(SensitiveWordRequest.BatchImportRequest request);

    /**
     * 批量操作敏感词
     *
     * @param request 批量操作请求
     */
    void batchOperation(SensitiveWordRequest.BatchOperationRequest request);

    /**
     * 根据 ID 查询敏感词
     *
     * @param id 敏感词 ID
     * @return 敏感词实体
     */
    RiskSensitiveWord getById(Long id);

    /**
     * 分页查询敏感词
     *
     * @param request 查询请求
     * @return 分页结果
     */
    Page<RiskSensitiveWord> getPage(SensitiveWordRequest request);

    /**
     * 检查文本是否包含敏感词
     *
     * @param text 待检测文本
     * @return true-包含敏感词，false-不包含
     */
    boolean containsSensitiveWord(String text);

    /**
     * 过滤文本中的敏感词
     *
     * @param text 待过滤文本
     * @return 过滤后的文本
     */
    String filterSensitiveWord(String text);

    /**
     * 获取所有启用的敏感词
     *
     * @return 启用的敏感词列表
     */
    List<RiskSensitiveWord> getAllEnabled();

    /**
     * 获取高风险敏感词
     *
     * @return 高风险敏感词列表
     */
    List<RiskSensitiveWord> getHighRiskWords();

    /**
     * 按分类查询敏感词
     *
     * @param category 分类
     * @return 敏感词列表
     */
    List<RiskSensitiveWord> getByCategory(String category);

    /**
     * 按关键词搜索敏感词
     *
     * @param keyword 关键词
     * @return 敏感词列表
     */
    List<RiskSensitiveWord> searchByKeyword(String keyword);

    /**
     * 统计各分类的敏感词数量
     *
     * @return 分类和数量映射
     */
    List<Map<String, Object>> countByCategory();

    /**
     * 统计各敏感级别的敏感词数量
     *
     * @return 敏感级别和数量映射
     */
    List<Map<String, Object>> countByLevel();

    /**
     * 统计各状态的敏感词数量
     *
     * @return 状态和数量映射
     */
    List<Map<String, Object>> countByStatus();

    /**
     * 启用/禁用敏感词
     *
     * @param id      敏感词 ID
     * @param enabled 是否启用
     */
    void toggleStatus(Long id, boolean enabled);

    /**
     * 检测文本并返回命中的敏感词列表
     *
     * @param text 待检测文本
     * @return 命中的敏感词列表
     */
    List<RiskSensitiveWord> detectSensitiveWords(String text);
}
