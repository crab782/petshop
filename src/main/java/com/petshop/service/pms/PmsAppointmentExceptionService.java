package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.AppointmentExceptionDTO;
import com.petshop.dto.pms.AppointmentExceptionRequest;
import com.petshop.entity.pms.PmsAppointmentException;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 预约异常服务接口
 * 用于处理预约过程中的异常情况
 */
public interface PmsAppointmentExceptionService extends IService<PmsAppointmentException> {

    /**
     * 分页查询预约异常列表
     *
     * @param merchantId 商家 ID
     * @param appointmentId 预约 ID
     * @param exceptionType 异常类型
     * @param status 处理状态
     * @param pageable 分页参数
     * @return 异常列表分页数据
     */
    Page<PmsAppointmentException> listExceptions(Integer merchantId, Integer appointmentId, String exceptionType, String status, Pageable pageable);

    /**
     * 根据 ID 查询异常详情
     *
     * @param id 异常 ID
     * @return 异常详情
     */
    PmsAppointmentException getById(Integer id);

    /**
     * 创建预约异常记录
     *
     * @param request 异常请求
     * @return 创建的异常记录
     */
    PmsAppointmentException create(AppointmentExceptionRequest request);

    /**
     * 处理预约异常
     *
     * @param id 异常 ID
     * @param handleMethod 处理方式
     * @param handleResult 处理结果
     * @param handlerId 处理人 ID
     * @return 更新后的异常记录
     */
    PmsAppointmentException handleException(Integer id, String handleMethod, String handleResult, Integer handlerId);

    /**
     * 处理异常并赔偿
     *
     * @param id 异常 ID
     * @param handleMethod 处理方式
     * @param handleResult 处理结果
     * @param compensationAmount 赔偿金额
     * @param handlerId 处理人 ID
     * @return 更新后的异常记录
     */
    PmsAppointmentException handleWithCompensation(Integer id, String handleMethod, String handleResult, BigDecimal compensationAmount, Integer handlerId);

    /**
     * 关闭异常记录
     *
     * @param id 异常 ID
     * @param handlerId 处理人 ID
     */
    void closeException(Integer id, Integer handlerId);

    /**
     * 批量处理异常
     *
     * @param ids 异常 ID 列表
     * @param handleMethod 处理方式
     * @param handleResult 处理结果
     * @param handlerId 处理人 ID
     */
    void batchHandle(List<Integer> ids, String handleMethod, String handleResult, Integer handlerId);

    /**
     * 统计商家异常数量
     *
     * @param merchantId 商家 ID
     * @param status 状态
     * @return 异常数量
     */
    long countByMerchantId(Integer merchantId, String status);

    /**
     * 统计异常类型分布
     *
     * @param merchantId 商家 ID
     * @return 异常类型 - 次数映射
     */
    Map<String, Long> countByExceptionType(Integer merchantId);

    /**
     * 查询待处理的异常记录
     *
     * @return 待处理异常记录列表
     */
    List<PmsAppointmentException> listPendingExceptions();

    /**
     * 统计赔偿总金额
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 赔偿总金额
     */
    BigDecimal getTotalCompensation(Integer merchantId, java.time.LocalDate startDate, java.time.LocalDate endDate);

    /**
     * 获取异常处理概览
     *
     * @param merchantId 商家 ID
     * @return 异常处理概览数据
     */
    AppointmentExceptionDTO getExceptionOverview(Integer merchantId);

    /**
     * 获取商家异常列表
     *
     * @param merchantId 商家 ID
     * @param status 状态
     * @return 异常信息列表
     */
    List<com.petshop.dto.pms.ExceptionInfoVO> getExceptions(Integer merchantId, String status);

    /**
     * 根据 ID 获取异常详情
     *
     * @param merchantId 商家 ID
     * @param id 异常 ID
     * @return 异常信息
     */
    com.petshop.dto.pms.ExceptionInfoVO getExceptionById(Integer merchantId, Integer id);

    /**
     * 上报预约异常
     *
     * @param merchantId 商家 ID
     * @param appointmentId 预约 ID
     * @param request 异常请求
     * @return 创建的异常记录
     */
    PmsAppointmentException reportException(Integer merchantId, Integer appointmentId, AppointmentExceptionRequest request);

    /**
     * 处理预约异常（商家端）
     *
     * @param merchantId 商家 ID
     * @param exceptionId 异常 ID
     * @param handleMethod 处理方式
     * @param handleResult 处理结果
     */
    void handleException(Integer merchantId, Integer exceptionId, String handleMethod, String handleResult);
}
