package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.OperationProjectDTO;
import com.petshop.dto.pms.OperationProjectRequest;
import com.petshop.entity.pms.PmsOperationProject;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 运营项目服务接口
 * 用于管理平台运营活动、推广项目和合作项目
 */
public interface PmsOperationProjectService extends IService<PmsOperationProject> {

    /**
     * 分页查询运营项目列表
     *
     * @param projectType 项目类型
     * @param status 项目状态
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param keyword 搜索关键字
     * @param pageable 分页参数
     * @return 项目列表分页数据
     */
    Page<PmsOperationProject> listProjects(String projectType, String status, LocalDate startDate, LocalDate endDate, String keyword, Pageable pageable);

    /**
     * 根据 ID 查询项目详情
     *
     * @param id 项目 ID
     * @return 项目详情
     */
    PmsOperationProject getById(Integer id);

    /**
     * 创建运营项目
     *
     * @param request 项目请求
     * @return 创建的项目
     */
    PmsOperationProject create(OperationProjectRequest request);

    /**
     * 更新运营项目
     *
     * @param id 项目 ID
     * @param request 项目请求
     * @return 更新后的项目
     */
    PmsOperationProject update(Integer id, OperationProjectRequest request);

    /**
     * 删除运营项目
     *
     * @param id 项目 ID
     */
    void delete(Integer id);

    /**
     * 批量删除项目
     *
     * @param ids 项目 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 更新项目状态
     *
     * @param id 项目 ID
     * @param status 状态
     */
    void updateStatus(Integer id, String status);

    /**
     * 完成项目
     *
     * @param id 项目 ID
     * @param actualResult 实际效果
     */
    void completeProject(Integer id, String actualResult);

    /**
     * 取消项目
     *
     * @param id 项目 ID
     * @param reason 取消原因
     */
    void cancelProject(Integer id, String reason);

    /**
     * 统计项目数量
     *
     * @param status 状态
     * @return 项目数量
     */
    long countByStatus(String status);

    /**
     * 统计各项目类型数量
     *
     * @return 项目类型 - 数量映射
     */
    Map<String, Long> countByProjectType();

    /**
     * 查询进行中的项目
     *
     * @return 进行中的项目列表
     */
    List<PmsOperationProject> listOngoingProjects();

    /**
     * 查询即将开始的项目
     *
     * @param days 天数
     * @return 即将开始的项目列表
     */
    List<PmsOperationProject> listUpcomingProjects(int days);

    /**
     * 查询即将结束的项目
     *
     * @param days 天数
     * @return 即将结束的项目列表
     */
    List<PmsOperationProject> listExpiringProjects(int days);

    /**
     * 获取项目概览数据
     *
     * @return 项目概览 DTO
     */
    OperationProjectDTO getProjectOverview();

    /**
     * 统计预算使用情况
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 预算统计 [总预算，已使用，剩余]
     */
    java.math.BigDecimal[] getBudgetStats(LocalDate startDate, LocalDate endDate);
}
