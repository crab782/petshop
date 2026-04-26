package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.InvoiceApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface InvoiceApplicationMapper extends BaseMapper<InvoiceApplication> {

    /**
     * 根据发票流水号查询申请
     *
     * @param invoiceNo 发票流水号
     * @return 发票申请
     */
    InvoiceApplication selectByInvoiceNo(@Param("invoiceNo") String invoiceNo);

    /**
     * 根据订单 ID 查询发票申请列表
     *
     * @param orderId 订单 ID
     * @return 发票申请列表
     */
    List<InvoiceApplication> selectByOrderId(@Param("orderId") Integer orderId);

    /**
     * 查询用户的发票申请列表
     *
     * @param userId 用户 ID
     * @param auditStatus 审核状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票申请列表
     */
    List<InvoiceApplication> selectUserInvoiceApplications(
            @Param("userId") Integer userId,
            @Param("auditStatus") String auditStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询商家的发票申请列表
     *
     * @param merchantId 商家 ID
     * @param auditStatus 审核状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票申请列表
     */
    List<InvoiceApplication> selectMerchantInvoiceApplications(
            @Param("merchantId") Integer merchantId,
            @Param("auditStatus") String auditStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待审核的发票申请
     *
     * @param merchantId 商家 ID
     * @return 待审核发票申请列表
     */
    List<InvoiceApplication> selectPendingAuditApplications(@Param("merchantId") Integer merchantId);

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
     * 更新发票状态
     *
     * @param id 申请 ID
     * @param invoiceStatus 新发票状态
     * @param invoiceCode 发票代码
     * @param invoiceUrl 发票 URL
     * @param issueTime 开票时间
     * @return 影响行数
     */
    int updateInvoiceStatus(
            @Param("id") Integer id,
            @Param("invoiceStatus") String invoiceStatus,
            @Param("invoiceCode") String invoiceCode,
            @Param("invoiceUrl") String invoiceUrl,
            @Param("issueTime") LocalDateTime issueTime);

    /**
     * 统计发票申请数量
     *
     * @param auditStatus 审核状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 申请数量
     */
    Long countInvoiceApplications(
            @Param("auditStatus") String auditStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计发票总金额
     *
     * @param invoiceStatus 发票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票总金额
     */
    BigDecimal sumInvoiceAmount(
            @Param("invoiceStatus") String invoiceStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按发票类型统计
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票类型统计列表
     */
    List<Map<String, Object>> statisticsByInvoiceType(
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
     * 查询发票申请详情，包含订单信息
     *
     * @param id 申请 ID
     * @return 发票申请详情
     */
    InvoiceApplication selectApplicationWithOrder(@Param("id") Integer id);

    /**
     * 取消发票申请
     *
     * @param id 申请 ID
     * @param cancelReason 取消原因
     * @return 影响行数
     */
    int cancelApplication(@Param("id") Integer id, @Param("cancelReason") String cancelReason);

    /**
     * 批量插入发票申请
     *
     * @param applications 发票申请列表
     * @return 影响行数
     */
    int batchInsert(@Param("applications") List<InvoiceApplication> applications);

    /**
     * 查询发票申请列表（分页）
     *
     * @param merchantId 商家 ID
     * @param auditStatus 审核状态
     * @param offset 偏移量
     * @param limit 限制数量
     * @return 发票申请列表
     */
    List<InvoiceApplication> selectApplicationList(
            @Param("merchantId") Integer merchantId,
            @Param("auditStatus") String auditStatus,
            @Param("offset") Integer offset,
            @Param("limit") Integer limit);

    /**
     * 查询今日发票申请数
     *
     * @param merchantId 商家 ID
     * @return 今日申请数
     */
    Long countTodayApplications(@Param("merchantId") Integer merchantId);

    /**
     * 查询发票申请成功率
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票申请成功率
     */
    Map<String, Object> calculateInvoiceSuccessRate(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询发票申请详情，包含购买方信息
     *
     * @param id 申请 ID
     * @return 发票申请详情
     */
    InvoiceApplication selectApplicationWithBuyerInfo(@Param("id") Integer id);
}
