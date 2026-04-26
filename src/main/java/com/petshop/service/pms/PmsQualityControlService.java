package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.pms.SatisfactionAnalysisDTO;
import com.petshop.entity.pms.PmsServiceReview;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 服务质量管控服务接口
 * 用于评价汇总、评分统计和服务质量分析
 */
public interface PmsQualityControlService extends IService<PmsServiceReview> {

    /**
     * 分页查询服务评价列表
     *
     * @param merchantId 商家 ID
     * @param serviceId 服务 ID
     * @param rating 评分
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param pageable 分页参数
     * @return 评价列表分页数据
     */
    com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceReview> listReviews(Integer merchantId, Integer serviceId, Integer rating, LocalDate startDate, LocalDate endDate, org.springframework.data.domain.Pageable pageable);

    /**
     * 根据 ID 查询评价详情
     *
     * @param id 评价 ID
     * @return 评价详情
     */
    PmsServiceReview getById(Integer id);

    /**
     * 创建服务评价
     *
     * @param review 评价信息
     * @return 创建的评价
     */
    PmsServiceReview create(PmsServiceReview review);

    /**
     * 更新评价
     *
     * @param id 评价 ID
     * @param review 评价信息
     * @return 更新后的评价
     */
    PmsServiceReview update(Integer id, PmsServiceReview review);

    /**
     * 删除评价
     *
     * @param id 评价 ID
     */
    void delete(Integer id);

    /**
     * 批量删除评价
     *
     * @param ids 评价 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 回复评价
     *
     * @param id 评价 ID
     * @param reply 回复内容
     * @param replierId 回复人 ID
     */
    void reply(Integer id, String reply, Integer replierId);

    /**
     * 点赞评价
     *
     * @param id 评价 ID
     */
    void like(Integer id);

    /**
     * 统计评价数量
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 评价数量
     */
    long countByMerchantId(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计各评分数量
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 评分 - 数量映射
     */
    Map<Integer, Long> countByRating(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 计算平均评分
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 平均评分
     */
    Double calculateAverageRating(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 计算好评率（评分>=4 为好评）
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 好评率
     */
    Double calculatePositiveRate(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取满意度分析
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 满意度分析 DTO
     */
    SatisfactionAnalysisDTO getSatisfactionAnalysis(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取评价趋势
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 评价趋势（日期 - 平均评分映射）
     */
    Map<LocalDate, Double> getRatingTrend(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取标签分布
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 标签 - 次数映射
     */
    Map<String, Long> getTagDistribution(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 统计服务评价数量
     *
     * @param serviceId 服务 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 评价数量
     */
    long countByServiceId(Integer serviceId, LocalDate startDate, LocalDate endDate);

    /**
     * 计算服务平均评分
     *
     * @param serviceId 服务 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 平均评分
     */
    Double calculateServiceAverageRating(Integer serviceId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取差评列表
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param limit 返回数量限制
     * @return 差评列表
     */
    List<PmsServiceReview> listNegativeReviews(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit);

    /**
     * 获取好评列表
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param limit 返回数量限制
     * @return 好评列表
     */
    List<PmsServiceReview> listPositiveReviews(Integer merchantId, LocalDate startDate, LocalDate endDate, int limit);

    /**
     * 统计回复率
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 回复率
     */
    Double calculateReplyRate(Integer merchantId, LocalDate startDate, LocalDate endDate);
}
