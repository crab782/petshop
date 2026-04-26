package com.petshop.service.risk;

import com.petshop.dto.risk.SensitiveWordDTO;
import com.petshop.dto.risk.SensitiveWordRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.SensitiveWord;

import java.util.List;

/**
 * 敏感词服务接口
 */
public interface SensitiveWordService {
    
    /**
     * 创建敏感词
     */
    SensitiveWord create(SensitiveWordRequest.CreateRequest request);
    
    /**
     * 更新敏感词
     */
    SensitiveWord update(SensitiveWordRequest.UpdateRequest request);
    
    /**
     * 删除敏感词
     */
    void delete(Long id);
    
    /**
     * 批量导入敏感词
     */
    void batchImport(SensitiveWordRequest.BatchImportRequest request);
    
    /**
     * 批量操作敏感词
     */
    void batchOperation(SensitiveWordRequest.BatchOperationRequest request);
    
    /**
     * 根据 ID 查询敏感词
     */
    SensitiveWord getById(Long id);
    
    /**
     * 分页查询敏感词
     */
    PageResult<SensitiveWord> getPage(SensitiveWordRequest request);
    
    /**
     * 检查文本是否包含敏感词
     */
    boolean containsSensitiveWord(String text);
    
    /**
     * 过滤文本中的敏感词
     */
    String filterSensitiveWord(String text);
    
    /**
     * 获取所有启用的敏感词
     */
    List<SensitiveWord> getAllEnabled();
}
