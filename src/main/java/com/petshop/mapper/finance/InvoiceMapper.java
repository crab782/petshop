package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.Invoice;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 发票 Mapper 接口
 */
@Mapper("financeInvoiceMapper")
public interface InvoiceMapper extends BaseMapper<Invoice> {

    /**
     * 根据发票申请编号查询
     *
     * @param invoiceApplyNo 发票申请编号
     * @return 发票
     */
    Invoice selectByApplyNo(@Param("invoiceApplyNo") String invoiceApplyNo);

    /**
     * 根据发票代码和号码查询
     *
     * @param invoiceCode 发票代码
     * @param invoiceNo 发票号码
     * @return 发票
     */
    Invoice selectByCodeAndNo(
            @Param("invoiceCode") String invoiceCode,
            @Param("invoiceNo") String invoiceNo);

    /**
     * 按开票状态查询发票列表
     *
     * @param invoiceStatus 开票状态
     * @param applyType 申请类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票列表
     */
    List<Invoice> selectByInvoiceStatus(
            @Param("invoiceStatus") String invoiceStatus,
            @Param("applyType") String applyType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询申请人的发票列表
     *
     * @param applicantId 申请人 ID
     * @param invoiceStatus 开票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票列表
     */
    List<Invoice> selectByApplicantId(
            @Param("applicantId") Integer applicantId,
            @Param("invoiceStatus") String invoiceStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按关联业务查询发票
     *
     * @param relatedType 关联业务类型
     * @param relatedId 关联业务 ID
     * @return 发票列表
     */
    List<Invoice> selectByRelated(
            @Param("relatedType") String relatedType,
            @Param("relatedId") Long relatedId);

    /**
     * 统计开票金额
     *
     * @param invoiceType 发票类型
     * @param invoiceStatus 开票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 开票金额
     */
    BigDecimal sumInvoiceAmount(
            @Param("invoiceType") String invoiceType,
            @Param("invoiceStatus") String invoiceStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计发票数量
     *
     * @param invoiceStatus 开票状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 发票数量
     */
    Integer countByInvoiceStatus(
            @Param("invoiceStatus") String invoiceStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
