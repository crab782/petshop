package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsImprovementSuggestion;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 优化建议服务接口
 */
public interface PmsImprovementSuggestionService {

    /**
     * 分页查询优化建议列表
     *
     * @param merchantId 商家 ID
     * @param status 处理状态
     * @param suggestionType 建议类型
     * @param pageable 分页参数
     * @return 优化建议分页数据
     */
    Page<PmsImprovementSuggestion> listSuggestions(Integer merchantId, String status, String suggestionType, Pageable pageable);

    /**
     * 根据 ID 查询优化建议
     *
     * @param id 优化建议 ID
     * @return 优化建议信息
     */
    PmsImprovementSuggestion getById(Integer id);

    /**
     * 创建优化建议
     *
     * @param suggestion 优化建议信息
     * @return 创建的优化建议
     */
    PmsImprovementSuggestion create(PmsImprovementSuggestion suggestion);

    /**
     * 更新优化建议
     *
     * @param suggestion 优化建议信息
     * @return 更新后的优化建议
     */
    PmsImprovementSuggestion update(PmsImprovementSuggestion suggestion);

    /**
     * 删除优化建议
     *
     * @param id 优化建议 ID
     */
    void delete(Integer id);

    /**
     * 处理优化建议
     *
     * @param id 优化建议 ID
     * @param feedback 处理反馈
     * @param status 处理状态
     */
    void processSuggestion(Integer id, String feedback, String status);

    /**
     * 统计采纳率
     *
     * @param merchantId 商家 ID
     * @return 采纳率统计信息
     */
    Map<String, Object> getAdoptionRateStats(Integer merchantId);

    /**
     * 统计建议类型分布
     *
     * @param merchantId 商家 ID
     * @return 建议类型分布
     */
    List<Map<String, Object>> getSuggestionTypeStats(Integer merchantId);

    /**
     * 查询已采纳的建议列表
     *
     * @param merchantId 商家 ID
     * @return 已采纳的建议列表
     */
    List<PmsImprovementSuggestion> listAdoptedSuggestions(Integer merchantId);

    /**
     * 批量处理优化建议
     *
     * @param ids 优化建议 ID 列表
     * @param feedback 处理反馈
     * @param status 处理状态
     */
    void batchProcessSuggestions(List<Integer> ids, String feedback, String status);
}
