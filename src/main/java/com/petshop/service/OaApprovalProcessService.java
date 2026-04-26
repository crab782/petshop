package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.oa.ApprovalProcessDTO;
import com.petshop.dto.oa.ApprovalProcessRequest;
import com.petshop.entity.OaApprovalProcess;

import java.util.List;

/**
 * 审批流程定义服务接口
 */
public interface OaApprovalProcessService extends IService<OaApprovalProcess> {
    
    /**
     * 创建审批流程定义
     *
     * @param request 审批流程创建请求
     * @param userId 创建人 ID
     * @return 流程定义 ID
     */
    Integer createProcess(ApprovalProcessRequest request, Integer userId);
    
    /**
     * 更新审批流程定义
     *
     * @param id 流程定义 ID
     * @param request 审批流程更新请求
     * @param userId 更新人 ID
     * @return 是否成功
     */
    boolean updateProcess(Integer id, ApprovalProcessRequest request, Integer userId);
    
    /**
     * 删除审批流程定义
     *
     * @param id 流程定义 ID
     * @return 是否成功
     */
    boolean deleteProcess(Integer id);
    
    /**
     * 根据 ID 查询审批流程定义
     *
     * @param id 流程定义 ID
     * @return 审批流程定义 DTO
     */
    ApprovalProcessDTO getProcessById(Integer id);
    
    /**
     * 根据类型查询审批流程定义列表
     *
     * @param type 审批类型
     * @return 审批流程定义列表
     */
    List<ApprovalProcessDTO> getProcessesByType(String type);
    
    /**
     * 查询所有启用的审批流程定义
     *
     * @return 启用的审批流程定义列表
     */
    List<ApprovalProcessDTO> getAllActiveProcesses();
    
    /**
     * 查询所有审批流程定义（包含禁用）
     *
     * @return 审批流程定义列表
     */
    List<ApprovalProcessDTO> getAllProcesses();
    
    /**
     * 启用/禁用审批流程定义
     *
     * @param id 流程定义 ID
     * @param isActive 是否启用
     * @return 是否成功
     */
    boolean updateProcessStatus(Integer id, Boolean isActive);
    
    /**
     * 更新流程排序
     *
     * @param id 流程定义 ID
     * @param sortOrder 排序顺序
     * @return 是否成功
     */
    boolean updateProcessSort(Integer id, Integer sortOrder);
    
    /**
     * 根据审批类型获取默认流程
     *
     * @param type 审批类型
     * @return 审批流程定义
     */
    OaApprovalProcess getDefaultProcessByType(String type);
}
