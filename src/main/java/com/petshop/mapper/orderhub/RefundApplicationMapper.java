package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.RefundApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface RefundApplicationMapper extends BaseMapper<RefundApplication> {

    /**
     * 根据退款流水号查询申请
     *
     * @param refundNo 退款流水号
     * @return 退款申请
     */
    RefundApplication selectByRefundNo(@Param("refundNo") String refundNo);

    /**
     * 根据订单 ID 查询退款申请列表
     *
     * @param orderId 订单 ID
     * @return 退款申请列表
     */
    List<RefundApplication> selectByOrderId(@Param("orderId") Integer orderId);

    /**
     * 查询用户的退款申请列表
     *
     * @param userId 用户 ID
     * @param auditStatus 审核状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款申请列表
     */
    List<RefundApplication> selectUserRefundApplications(
            @Param("userId") Integer userId,
            @Param("auditStatus") String auditStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询商家的退款申请列表
     *
     * @param merchantId 商家 ID
     * @param auditStatus 审核状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款申请列表
     */
    List<RefundApplication> selectMerchantRefundApplications(
            @Param("merchantId") Integer merchantId,
            @Param("auditStatus") String auditStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待审核的退款申请
     *
     * @param merchantId 商家 ID
     * @return 待审核退款申请列表
     */
    List<RefundApplication> selectPendingAuditApplications(@Param("merchantId") Integer merchantId);

    /**
     * 更新审核状态
     *
     * @param id 申请 ID
     * @param auditStatus 新审核状态
     * @param auditTime 审核时间
     * @param auditorId 审核人 ID
     * @param auditRemark 审核备注
     * @return 影响行数
     */
    int updateAuditStatus(
            @Param("id") Integer id,
            @Param("auditStatus") String auditStatus,
            @Param("auditTime") LocalDateTime auditTime,
            @Param("auditorId") Integer auditorId,
            @Param("auditRemark") String auditRemark);

    /**
     * 更新退款状态
     *
     * @param id 申请 ID
     * @param refundStatus 新退款状态
     * @param refundTime 退款时间
     * @param transactionId 交易流水号
     * @return 影响行数
     */
    int updateRefundStatus(
            @Param("id") Integer id,
            @Param("refundStatus") String refundStatus,
            @Param("refundTime") LocalDateTime refundTime,
            @Param("transactionId") String transactionId);

    /**
     * 统计退款申请数量
     *
     * @param auditStatus 审核状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 申请数量
     */
    Long countRefundApplications(
            @Param("auditStatus") String auditStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计退款总金额
     *
     * @param refundStatus 退款状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款总金额
     */
    BigDecimal sumRefundAmount(
            @Param("refundStatus") String refundStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按退款原因统计
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款原因统计列表
     */
    List<Map<String, Object>> statisticsByRefundReason(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按审核状态统计
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 审核状态统计列表
     */
    List<Map<String, Object>> statisticsByAuditStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询退款申请详情，包含订单信息
     *
     * @param id 申请 ID
     * @return 退款申请详情
     */
    RefundApplication selectApplicationWithOrder(@Param("id") Integer id);

    /**
     * 取消退款申请
     *
     * @param id 申请 ID
     * @param cancelReason 取消原因
     * @return 影响行数
     */
    int cancelApplication(@Param("id") Integer id, @Param("cancelReason") String cancelReason);

    /**
     * 批量插入退款申请
     *
     * @param applications 退款申请列表
     * @return 影响行数
     */
    int batchInsert(@Param("applications") List<RefundApplication> applications);

    /**
     * 查询退款申请列表（分页）
     *
     * @param merchantId 商家 ID
     * @param auditStatus 审核状态
     * @param offset 偏移量
     * @param limit 限制数量
     * @return 退款申请列表
     */
    List<RefundApplication> selectApplicationList(
            @Param("merchantId") Integer merchantId,
            @Param("auditStatus") String auditStatus,
            @Param("offset") Integer offset,
            @Param("limit") Integer limit);

    /**
     * 查询今日退款申请数
     *
     * @param merchantId 商家 ID
     * @return 今日申请数
     */
    Long countTodayApplications(@Param("merchantId") Integer merchantId);

    /**
     * 查询退款成功率
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款成功率
     */
    Map<String, Object> calculateRefundSuccessRate(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
