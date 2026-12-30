package com.petshop.finance.service;

import com.petshop.finance.entity.CollectionRecord;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 催收记录服务接口
 */
public interface CollectionRecordService {

    /**
     * 创建催收记录
     * @param record 催收记录
     * @return 创建的催收记录
     */
    CollectionRecord create(CollectionRecord record);

    /**
     * 更新催收记录
     * @param record 催收记录
     * @return 更新后的催收记录
     */
    CollectionRecord update(CollectionRecord record);

    /**
     * 根据ID查询催收记录
     * @param id 催收记录ID
     * @return 催收记录
     */
    CollectionRecord findById(Integer id);

    /**
     * 查询全部催收记录
     * @return 催收记录列表
     */
    List<CollectionRecord> findAll();

    /**
     * 根据用户ID查询催收记录
     * @param userId 用户ID
     * @return 催收记录列表
     */
    List<CollectionRecord> findByUserId(Integer userId);

    /**
     * 根据商家ID查询催收记录
     * @param merchantId 商家ID
     * @return 催收记录列表
     */
    List<CollectionRecord> findByMerchantId(Integer merchantId);

    /**
     * 根据催收状态查询记录
     * @param status 催收状态（pending/in_progress/completed/failed）
     * @return 催收记录列表
     */
    List<CollectionRecord> findByStatus(String status);

    /**
     * 根据催收方式查询记录
     * @param method 催收方式（phone/sms/visit/legal）
     * @return 催收记录列表
     */
    List<CollectionRecord> findByMethod(String method);

    /**
     * 根据贷款类型和贷款ID查询催收记录
     * @param loanType 贷款类型（installment/merchant_loan）
     * @param loanId 贷款ID
     * @return 催收记录列表
     */
    List<CollectionRecord> findByLoan(String loanType, Integer loanId);

    /**
     * 根据催收员ID查询催收记录
     * @param collectorId 催收员ID
     * @return 催收记录列表
     */
    List<CollectionRecord> findByCollectorId(Integer collectorId);

    /**
     * 查询逾期天数超过指定天数的催收记录
     * @param days 逾期天数阈值
     * @return 催收记录列表
     */
    List<CollectionRecord> findByOverdueDaysAbove(Integer days);

    /**
     * 查询逾期金额超过指定金额的催收记录
     * @param amount 逾期金额阈值
     * @return 催收记录列表
     */
    List<CollectionRecord> findByOverdueAmountAbove(BigDecimal amount);

    /**
     * 查询需要催收提醒的记录
     * @param days 提前天数
     * @return 催收记录列表
     */
    List<CollectionRecord> findUpcomingReminders(int days);

    /**
     * 更新催收状态
     * @param id 催收记录ID
     * @param status 新状态
     * @param note 备注
     * @return 更新后的催收记录
     */
    CollectionRecord updateStatus(Integer id, String status, String note);

    /**
     * 设置承诺还款日期
     * @param id 催收记录ID
     * @param promisedDate 承诺还款日期
     * @return 更新后的催收记录
     */
    CollectionRecord setPromisedPaymentDate(Integer id, LocalDate promisedDate);

    /**
     * 分配催收员
     * @param id 催收记录ID
     * @param collectorId 催收员ID
     * @return 更新后的催收记录
     */
    CollectionRecord assignCollector(Integer id, Integer collectorId);

    /**
     * 获取催收统计数据
     * @return 统计数据
     */
    Map<String, Object> getCollectionStatistics();

    /**
     * 统计指定状态的催收记录数量
     * @param status 催收状态
     * @return 数量
     */
    int countByStatus(String status);

    /**
     * 统计指定用户的催收记录数量
     * @param userId 用户ID
     * @return 数量
     */
    int countByUserId(Integer userId);

    /**
     * 统计指定商家的催收记录数量
     * @param merchantId 商家ID
     * @return 数量
     */
    int countByMerchantId(Integer merchantId);

    /**
     * 计算指定用户的总逾期金额
     * @param userId 用户ID
     * @return 总逾期金额
     */
    BigDecimal sumOverdueAmountByUserId(Integer userId);

    /**
     * 计算指定商家的总逾期金额
     * @param merchantId 商家ID
     * @return 总逾期金额
     */
    BigDecimal sumOverdueAmountByMerchantId(Integer merchantId);

    /**
     * 删除催收记录
     * @param id 催收记录ID
     */
    void delete(Integer id);

    /**
     * 批量删除催收记录
     * @param ids 催收记录ID列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 发送催收提醒
     * @param record 催收记录
     * @return 是否发送成功
     */
    boolean sendCollectionReminder(CollectionRecord record);
}
