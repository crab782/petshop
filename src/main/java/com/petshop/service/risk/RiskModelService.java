package com.petshop.service.risk;

import com.petshop.dto.risk.RiskRuleRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskModel;
import com.petshop.entity.risk.RiskRule;

import java.util.List;

/**
 * 风控模型服务接口
 */
public interface RiskModelService {
    
    /**
     * 创建风控模型
     */
    RiskModel create(RiskModel model);
    
    /**
     * 更新风控模型
     */
    RiskModel update(RiskModel model);
    
    /**
     * 删除风控模型
     */
    void delete(Long id);
    
    /**
     * 根据 ID 查询风控模型
     */
    RiskModel getById(Long id);
    
    /**
     * 分页查询风控模型
     */
    PageResult<RiskModel> getPage(RiskRuleRequest request);
    
    /**
     * 获取所有风控模型
     */
    List<RiskModel> getAll();
    
    /**
     * 训练模型
     */
    void trainModel(Long id);
    
    /**
     * 部署模型
     */
    void deployModel(Long id);
    
    /**
     * 评估模型
     */
    void evaluateModel(Long id);
}
