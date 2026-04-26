package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.TrainingRecordDTO;
import com.petshop.entity.pms.PmsTrainingRecord;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 培训记录服务接口
 * 用于记录商家参与培训的情况和考核结果
 */
public interface PmsTrainingRecordService extends IService<PmsTrainingRecord> {

    /**
     * 分页查询培训记录列表
     *
     * @param trainingId 培训 ID
     * @param merchantId 商家 ID
     * @param attendance 出勤状态
     * @param startDate 开始时间
     * @param endDate 结束时间
     * @param pageable 分页参数
     * @return 培训记录列表分页数据
     */
    Page<PmsTrainingRecord> listRecords(Integer trainingId, Integer merchantId, String attendance, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);

    /**
     * 根据 ID 查询培训记录详情
     *
     * @param id 培训记录 ID
     * @return 培训记录详情
     */
    PmsTrainingRecord getById(Integer id);

    /**
     * 创建培训记录
     *
     * @param record 培训记录
     * @return 创建的培训记录
     */
    PmsTrainingRecord create(PmsTrainingRecord record);

    /**
     * 批量创建培训记录
     *
     * @param records 培训记录列表
     */
    void batchCreate(List<PmsTrainingRecord> records);

    /**
     * 更新培训记录
     *
     * @param id 培训记录 ID
     * @param record 培训记录
     * @return 更新后的培训记录
     */
    PmsTrainingRecord update(Integer id, PmsTrainingRecord record);

    /**
     * 更新出勤状态
     *
     * @param id 培训记录 ID
     * @param attendance 出勤状态
     */
    void updateAttendance(Integer id, String attendance);

    /**
     * 更新考核分数
     *
     * @param id 培训记录 ID
     * @param score 分数
     */
    void updateScore(Integer id, BigDecimal score);

    /**
     * 提交培训反馈
     *
     * @param id 培训记录 ID
     * @param feedback 反馈内容
     */
    void submitFeedback(Integer id, String feedback);

    /**
     * 完成培训记录
     *
     * @param id 培训记录 ID
     */
    void completeRecord(Integer id);

    /**
     * 删除培训记录
     *
     * @param id 培训记录 ID
     */
    void delete(Integer id);

    /**
     * 批量删除培训记录
     *
     * @param ids 培训记录 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 统计培训记录数量
     *
     * @param trainingId 培训 ID
     * @return 记录数量
     */
    long countByTrainingId(Integer trainingId);

    /**
     * 统计各出勤状态数量
     *
     * @param trainingId 培训 ID
     * @return 出勤状态 - 数量映射
     */
    Map<String, Long> countByAttendance(Integer trainingId);

    /**
     * 计算平均分数
     *
     * @param trainingId 培训 ID
     * @return 平均分数
     */
    BigDecimal calculateAverageScore(Integer trainingId);

    /**
     * 获取最高分
     *
     * @param trainingId 培训 ID
     * @return 最高分
     */
    BigDecimal getHighestScore(Integer trainingId);

    /**
     * 获取最低分
     *
     * @param trainingId 培训 ID
     * @return 最低分
     */
    BigDecimal getLowestScore(Integer trainingId);

    /**
     * 统计通过率（分数>=60 为通过）
     *
     * @param trainingId 培训 ID
     * @return 通过率
     */
    Double calculatePassRate(Integer trainingId);

    /**
     * 查询商家的培训记录
     *
     * @param merchantId 商家 ID
     * @param limit 返回数量限制
     * @return 培训记录列表
     */
    List<PmsTrainingRecord> getMerchantRecords(Integer merchantId, int limit);

    /**
     * 获取培训记录概览
     *
     * @param trainingId 培训 ID
     * @return 培训记录概览 DTO
     */
    TrainingRecordDTO getRecordOverview(Integer trainingId);
}
