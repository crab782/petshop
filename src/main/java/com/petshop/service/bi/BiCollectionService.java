package com.petshop.service.bi;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiCollectionTaskDTO;
import com.petshop.entity.bi.BiCollectionLog;
import com.petshop.entity.bi.BiCollectionTask;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;

/**
 * BI 数据采集服务接口
 * 负责数据采集、清洗、转换等任务
 */
public interface BiCollectionService extends IService<BiCollectionTask> {

    /**
     * 手动触发数据采集
     *
     * @param collectionType 采集类型：full/incremental/realtime
     */
    void manualTriggerCollection(String collectionType);

    /**
     * 分页查询采集日志
     *
     * @param page         分页对象
     * @param taskType     任务类型
     * @param status       采集状态
     * @param startTime    开始时间
     * @param endTime      结束时间
     * @return 采集日志分页数据
     */
    IPage<BiCollectionLog> getCollectionLogs(Page<BiCollectionLog> page, String taskType, String status,
                                              LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 分页查询采集任务
     *
     * @param page 分页对象
     * @return 采集任务分页数据
     */
    IPage<BiCollectionTask> getCollectionTasks(Page<BiCollectionTask> page);

    /**
     * 创建采集任务
     *
     * @param taskDTO 任务 DTO
     * @return 创建的任务
     */
    BiCollectionTask createCollectionTask(BiCollectionTaskDTO taskDTO);

    /**
     * 更新采集任务
     *
     * @param taskId 任务 ID
     * @param taskDTO 任务 DTO
     * @return 更新后的任务
     */
    BiCollectionTask updateCollectionTask(Long taskId, BiCollectionTaskDTO taskDTO);

    /**
     * 删除采集任务
     *
     * @param taskId 任务 ID
     */
    void deleteCollectionTask(Long taskId);

    /**
     * 执行采集任务
     *
     * @param taskId 任务 ID
     */
    void executeCollectionTask(Long taskId);

    /**
     * 采集用户数据
     */
    void collectUserData();

    /**
     * 采集商家数据
     */
    void collectMerchantData();

    /**
     * 采集商品数据
     */
    void collectProductData();

    /**
     * 采集订单数据
     */
    void collectOrderData();

    /**
     * 采集服务数据
     */
    void collectServiceData();

    /**
     * 采集营销数据
     */
    void collectMarketingData();

    /**
     * 数据去重
     *
     * @param targetTable 目标表名
     */
    void deduplicate(String targetTable);

    /**
     * 处理异常值
     *
     * @param targetTable 目标表名
     */
    void handleOutliers(String targetTable);

    /**
     * 填充缺失值
     *
     * @param targetTable 目标表名
     */
    void fillMissingValues(String targetTable);

    /**
     * 统一数据格式
     *
     * @param targetTable 目标表名
     */
    void unifyFormat(String targetTable);
}
