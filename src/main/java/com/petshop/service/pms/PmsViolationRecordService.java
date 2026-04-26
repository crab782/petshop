package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsViolationRecord;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 违规记录服务接口
 */
public interface PmsViolationRecordService {

    /**
     * 分页查询违规记录列表
     *
     * @param merchantId 商家 ID
     * @param violationType 违规类型
     * @param status 处理状态
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param pageable 分页参数
     * @return 违规记录分页数据
     */
    Page<PmsViolationRecord> listViolationRecords(Integer merchantId, String violationType, String status, 
                                                   LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);

    /**
     * 根据 ID 查询违规记录
     *
     * @param id 违规记录 ID
     * @return 违规记录信息
     */
    PmsViolationRecord getById(Integer id);

    /**
     * 创建违规记录
     *
     * @param violationRecord 违规记录信息
     * @return 创建的违规记录
     */
    PmsViolationRecord create(PmsViolationRecord violationRecord);

    /**
     * 更新违规记录
     *
     * @param violationRecord 违规记录信息
     * @return 更新后的违规记录
     */
    PmsViolationRecord update(PmsViolationRecord violationRecord);

    /**
     * 删除违规记录
     *
     * @param id 违规记录 ID
     */
    void delete(Integer id);

    /**
     * 处理违规记录
     *
     * @param id 违规记录 ID
     * @param handleMethod 处理方式
     * @param handleResult 处理结果
     * @param fineAmount 罚款金额
     */
    void handleViolation(Integer id, String handleMethod, String handleResult, Double fineAmount);

    /**
     * 统计罚款金额
     *
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 罚款统计信息
     */
    Map<String, Object> getFineStats(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 统计违规类型分布
     *
     * @param merchantId 商家 ID
     * @return 违规类型分布
     */
    List<Map<String, Object>> getViolationTypeStats(Integer merchantId);

    /**
     * 批量处理违规记录
     *
     * @param ids 违规记录 ID 列表
     * @param handleMethod 处理方式
     * @param handleResult 处理结果
     */
    void batchHandleViolations(List<Integer> ids, String handleMethod, String handleResult);
}
