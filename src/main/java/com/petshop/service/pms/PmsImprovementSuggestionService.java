package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ImprovementSuggestionRequest;
import com.petshop.entity.pms.PmsImprovementSuggestion;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * 优化建议服务接口
 * 用于收集和管理来自系统、用户、商家和平台的优化建议
 */
public interface PmsImprovementSuggestionService extends IService<PmsImprovementSuggestion> {

    /**
     * 分页查询优化建议列表
     *
     * @param suggestionType 建议类型
     * @param source 来源
     * @param status 处理状态
     * @param priority 优先级
     * @param pageable 分页参数
     * @return 建议列表分页数据
     */
    Page<PmsImprovementSuggestion> listSuggestions(String suggestionType, String source, String status, String priority, Pageable pageable);

    /**
     * 根据 ID 查询建议详情
     *
     * @param id 建议 ID
     * @return 建议详情
     */
    PmsImprovementSuggestion getById(Integer id);

    /**
     * 创建优化建议
     *
     * @param request 建议请求
     * @param sourceId 来源 ID
     * @return 创建的建议
     */
    PmsImprovementSuggestion create(ImprovementSuggestionRequest request, Integer sourceId);

    /**
     * 处理优化建议
     *
     * @param id 建议 ID
     * @param status 处理状态
     * @param handleResult 处理结果
     * @param handlerId 处理人 ID
     * @return 更新后的建议
     */
    PmsImprovementSuggestion handleSuggestion(Integer id, String status, String handleResult, Integer handlerId);

    /**
     * 采纳建议
     *
     * @param id 建议 ID
     * @param handlerId 处理人 ID
     */
    void adoptSuggestion(Integer id, Integer handlerId);

    /**
     * 拒绝建议
     *
     * @param id 建议 ID
     * @param reason 拒绝原因
     * @param handlerId 处理人 ID
     */
    void rejectSuggestion(Integer id, String reason, Integer handlerId);

    /**
     * 更新建议优先级
     *
     * @param id 建议 ID
     * @param priority 优先级
     */
    void updatePriority(Integer id, String priority);

    /**
     * 批量处理建议
     *
     * @param ids 建议 ID 列表
     * @param status 处理状态
     * @param handleResult 处理结果
     * @param handlerId 处理人 ID
     */
    void batchHandle(List<Integer> ids, String status, String handleResult, Integer handlerId);

    /**
     * 统计待处理建议数量
     *
     * @return 待处理建议数量
     */
    long countPendingSuggestions();

    /**
     * 统计各类型建议数量
     *
     * @return 类型 - 数量映射
     */
    java.util.Map<String, Long> countByType();

    /**
     * 统计各来源建议数量
     *
     * @return 来源 - 数量映射
     */
    java.util.Map<String, Long> countBySource();

    /**
     * 查询用户的建议历史
     *
     * @param sourceId 来源 ID
     * @param limit 返回数量限制
     * @return 建议列表
     */
    List<PmsImprovementSuggestion> getUserSuggestions(Integer sourceId, int limit);

    /**
     * 获取高优先级建议列表
     *
     * @return 高优先级建议列表
     */
    List<PmsImprovementSuggestion> listHighPrioritySuggestions();
}
