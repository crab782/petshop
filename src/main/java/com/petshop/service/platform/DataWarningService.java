package com.petshop.service.platform;

import com.petshop.dto.platform.DataWarningDTO;
import com.petshop.dto.platform.WarningRuleDTO;

import java.util.List;

/**
 * 数据预警服务接口
 */
public interface DataWarningService {

    /**
     * 获取预警列表
     *
     * @param status 预警状态
     * @param level  预警级别
     * @return 预警列表
     */
    List<DataWarningDTO> getWarnings(String status, String level);

    /**
     * 获取预警详情
     *
     * @param id 预警 ID
     * @return 预警详情
     */
    DataWarningDTO getWarningById(Long id);

    /**
     * 处理预警
     *
     * @param id     预警 ID
     * @param handler 处理人
     * @param remark  处理备注
     * @return 处理结果
     */
    boolean handleWarning(Long id, String handler, String remark);

    /**
     * 获取预警规则列表
     *
     * @return 预警规则列表
     */
    List<WarningRuleDTO> getWarningRules();

    /**
     * 获取预警规则详情
     *
     * @param id 规则 ID
     * @return 预警规则详情
     */
    WarningRuleDTO getWarningRuleById(Long id);

    /**
     * 更新预警规则
     *
     * @param rule 预警规则
     * @return 更新结果
     */
    boolean updateWarningRule(WarningRuleDTO rule);

    /**
     * 创建预警
     *
     * @param warningType 预警类型
     * @param level       预警级别
     * @param title       预警标题
     * @param content     预警内容
     * @param dataValue   数据值
     * @param threshold   阈值
     * @return 预警 ID
     */
    Long createWarning(String warningType, String level, String title, String content, 
                      String dataValue, String threshold);

    /**
     * 检查营收异常
     */
    void checkRevenueAnomaly();

    /**
     * 检查订单异常
     */
    void checkOrderAnomaly();

    /**
     * 检查用户异常
     */
    void checkUserAnomaly();

    /**
     * 检查店铺异常
     */
    void checkShopAnomaly();

    /**
     * 检查商品异常
     */
    void checkProductAnomaly();
}
