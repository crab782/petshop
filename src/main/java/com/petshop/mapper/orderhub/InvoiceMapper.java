package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.Invoice;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface InvoiceMapper extends BaseMapper<Invoice> {

    /**
     * 根据发票代码和号码查询发票
     *
     * @param invoiceCode 发票代码
     * @param invoiceNo 发票号码
     * @return 发票信息
     */
    Invoice selectByCodeAndNo(
            @Param("invoiceCode") String invoiceCode,
            @Param("invoiceNo") String invoiceNo);

    /**
     * 根据唯一发票号查询发票
     *
     * @param uniqueInvoiceNo 唯一发票号
     * @return 发票信息
     */
    Invoice selectByUniqueInvoiceNo(@Param("uniqueInvoiceNo") String uniqueInvoiceNo);

    /**
     * 根据订单 ID 查询发票列表
     *
     * @param orderId 订单 ID
     * @return 发票列表
     */
    List<Invoice> selectByOrderId(@Param("orderId") Integer orderId);

    /**
     * 查询用户的发票列表
     *
     * @param userId 用户 ID
     * @param issueStatus 开票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票列表
     */
    List<Invoice> selectUserInvoices(
            @Param("userId") Integer userId,
            @Param("issueStatus") String issueStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询商家的发票列表
     *
     * @param merchantId 商家 ID
     * @param issueStatus 开票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票列表
     */
    List<Invoice> selectMerchantInvoices(
            @Param("merchantId") Integer merchantId,
            @Param("issueStatus") String issueStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计发票数量
     *
     * @param issueStatus 开票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票数量
     */
    Long countInvoices(
            @Param("issueStatus") String issueStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计发票总金额
     *
     * @param merchantId 商家 ID
     * @param issueStatus 开票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票总金额
     */
    BigDecimal sumInvoiceAmount(
            @Param("merchantId") Integer merchantId,
            @Param("issueStatus") String issueStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计税额总额
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 税额总额
     */
    BigDecimal sumTaxAmount(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按发票类型统计
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票类型统计列表
     */
    List<Map<String, Object>> statisticsByInvoiceType(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按开票状态统计
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 开票状态统计列表
     */
    List<Map<String, Object>> statisticsByIssueStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按日期分组统计发票金额
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 日期分组统计列表
     */
    List<Map<String, Object>> groupInvoicesByDate(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询发票详情，包含订单信息
     *
     * @param id 发票 ID
     * @return 发票详情
     */
    Invoice selectInvoiceWithOrder(@Param("id") Integer id);

    /**
     * 更新开票状态
     *
     * @param id 发票 ID
     * @param issueStatus 新开票状态
     * @param issueTime 开票时间
     * @param invoiceUrl 发票 URL
     * @param pdfUrl PDF URL
     * @return 影响行数
     */
    int updateIssueStatus(
            @Param("id") Integer id,
            @Param("issueStatus") String issueStatus,
            @Param("issueTime") LocalDateTime issueTime,
            @Param("invoiceUrl") String invoiceUrl,
            @Param("pdfUrl") String pdfUrl);

    /**
     * 更新红冲状态
     *
     * @param id 发票 ID
     * @param redLetterStatus 红冲状态
     * @param redLetterReason 红冲原因
     * @param redLetterTime 红冲时间
     * @return 影响行数
     */
    int updateRedLetterStatus(
            @Param("id") Integer id,
            @Param("redLetterStatus") String redLetterStatus,
            @Param("redLetterReason") String redLetterReason,
            @Param("redLetterTime") LocalDateTime redLetterTime);

    /**
     * 查询发票列表（分页）
     *
     * @param merchantId 商家 ID
     * @param issueStatus 开票状态
     * @param offset 偏移量
     * @param limit 限制数量
     * @return 发票列表
     */
    List<Invoice> selectInvoiceList(
            @Param("merchantId") Integer merchantId,
            @Param("issueStatus") String issueStatus,
            @Param("offset") Integer offset,
            @Param("limit") Integer limit);

    /**
     * 查询今日开票数
     *
     * @param merchantId 商家 ID
     * @return 今日开票数
     */
    Long countTodayInvoices(@Param("merchantId") Integer merchantId);

    /**
     * 查询红冲发票列表
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 红冲发票列表
     */
    List<Invoice> selectRedLetterInvoices(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 批量插入发票
     *
     * @param invoices 发票列表
     * @return 影响行数
     */
    int batchInsert(@Param("invoices") List<Invoice> invoices);

    /**
     * 查询平均发票金额
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 平均发票金额
     */
    BigDecimal averageInvoiceAmount(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
