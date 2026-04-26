package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsImprovementSuggestion;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 改进建议 Mapper 接口
 * 用于管理服务改进建议
 */
@Mapper
public interface PmsImprovementSuggestionMapper extends BaseMapper<PmsImprovementSuggestion> {

    /**
     * 根据商家 ID 查询建议
     * @param merchantId 商家 ID
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<PmsImprovementSuggestion> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据服务项 ID 查询建议
     * @param serviceItemId 服务项 ID
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE service_item_id = #{serviceItemId} ORDER BY created_at DESC")
    List<PmsImprovementSuggestion> selectByServiceItemId(@Param("serviceItemId") Integer serviceItemId);

    /**
     * 根据建议类型查询
     * @param suggestionType 建议类型
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE suggestion_type = #{suggestionType} ORDER BY created_at DESC")
    List<PmsImprovementSuggestion> selectBySuggestionType(@Param("suggestionType") String suggestionType);

    /**
     * 根据处理状态查询
     * @param status 状态
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE status = #{status} ORDER BY created_at DESC")
    List<PmsImprovementSuggestion> selectByStatus(@Param("status") String status);

    /**
     * 根据优先级查询
     * @param priority 优先级
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE priority = #{priority} ORDER BY created_at DESC")
    List<PmsImprovementSuggestion> selectByPriority(@Param("priority") String priority);

    /**
     * 根据提交人 ID 查询
     * @param submitterId 提交人 ID
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE submitter_id = #{submitterId} ORDER BY created_at DESC")
    List<PmsImprovementSuggestion> selectBySubmitterId(@Param("submitterId") Integer submitterId);

    /**
     * 查询待处理的建议
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE status = 'pending' ORDER BY created_at ASC")
    List<PmsImprovementSuggestion> selectPendingSuggestions();

    /**
     * 查询已采纳的建议
     * @return 建议列表
     */
    @Select("SELECT * FROM pms_improvement_suggestion WHERE status = 'adopted' ORDER BY handle_time DESC")
    List<PmsImprovementSuggestion> selectAdoptedSuggestions();

    /**
     * 查询指定时间范围内的建议
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 建议列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_improvement_suggestion " +
            "WHERE created_at BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY created_at DESC" +
            "</script>")
    List<PmsImprovementSuggestion> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计建议数量
     * @param status 状态
     * @return 建议数量
     */
    @Select("SELECT COUNT(*) FROM pms_improvement_suggestion WHERE status = #{status}")
    Integer countByStatus(@Param("status") String status);

    /**
     * 统计商家建议数量
     * @param merchantId 商家 ID
     * @param status 状态
     * @return 建议数量
     */
    @Select("SELECT COUNT(*) FROM pms_improvement_suggestion WHERE merchant_id = #{merchantId} AND status = #{status}")
    Integer countByMerchantAndStatus(@Param("merchantId") Integer merchantId, @Param("status") String status);

    /**
     * 统计采纳率
     * @param merchantId 商家 ID
     * @return 采纳率
     */
    @Select("<script>" +
            "SELECT COUNT(CASE WHEN status = 'adopted' THEN 1 END) * 1.0 / COUNT(*) " +
            "FROM pms_improvement_suggestion WHERE merchant_id = #{merchantId}" +
            "</script>")
    Double calculateAdoptionRate(@Param("merchantId") Integer merchantId);
}
