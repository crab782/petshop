package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceTrainingDTO;
import com.petshop.entity.pms.PmsServiceTraining;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 服务培训服务接口
 * 用于管理平台组织的商家服务培训活动
 */
public interface PmsServiceTrainingService extends IService<PmsServiceTraining> {

    /**
     * 分页查询服务培训列表
     *
     * @param trainingType 培训类型
     * @param status 培训状态
     * @param keyword 搜索关键字
     * @param startDate 开始时间
     * @param endDate 结束时间
     * @param pageable 分页参数
     * @return 培训列表分页数据
     */
    Page<PmsServiceTraining> listTrainings(String trainingType, String status, String keyword, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);

    /**
     * 根据 ID 查询培训详情
     *
     * @param id 培训 ID
     * @return 培训详情
     */
    PmsServiceTraining getById(Integer id);

    /**
     * 创建服务培训
     *
     * @param training 培训信息
     * @return 创建的培训
     */
    PmsServiceTraining create(PmsServiceTraining training);

    /**
     * 更新服务培训
     *
     * @param id 培训 ID
     * @param training 培训信息
     * @return 更新后的培训
     */
    PmsServiceTraining update(Integer id, PmsServiceTraining training);

    /**
     * 删除服务培训
     *
     * @param id 培训 ID
     */
    void delete(Integer id);

    /**
     * 批量删除培训
     *
     * @param ids 培训 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 更新培训状态
     *
     * @param id 培训 ID
     * @param status 状态
     */
    void updateStatus(Integer id, String status);

    /**
     * 开始培训
     *
     * @param id 培训 ID
     */
    void startTraining(Integer id);

    /**
     * 完成培训
     *
     * @param id 培训 ID
     */
    void completeTraining(Integer id);

    /**
     * 取消培训
     *
     * @param id 培训 ID
     * @param reason 取消原因
     */
    void cancelTraining(Integer id, String reason);

    /**
     * 统计培训数量
     *
     * @param status 状态
     * @return 培训数量
     */
    long countByStatus(String status);

    /**
     * 统计各培训类型数量
     *
     * @return 培训类型 - 数量映射
     */
    Map<String, Long> countByTrainingType();

    /**
     * 查询即将开始的培训
     *
     * @param days 天数
     * @return 即将开始的培训列表
     */
    List<PmsServiceTraining> listUpcomingTrainings(int days);

    /**
     * 查询进行中的培训
     *
     * @return 进行中的培训列表
     */
    List<PmsServiceTraining> listOngoingTrainings();

    /**
     * 获取培训概览数据
     *
     * @return 培训概览 DTO
     */
    ServiceTrainingDTO getTrainingOverview();

    /**
     * 统计参与人数
     *
     * @param trainingId 培训 ID
     * @return 参与人数
     */
    Integer countParticipants(Integer trainingId);

    /**
     * 统计平均考核分数
     *
     * @param trainingId 培训 ID
     * @return 平均分数
     */
    Double calculateAverageScore(Integer trainingId);
}
