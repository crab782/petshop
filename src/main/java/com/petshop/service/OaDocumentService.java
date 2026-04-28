package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaDocumentDTO;
import com.petshop.dto.OaDocumentRequest;
import com.petshop.dto.oa.DocumentReadDTO;
import com.petshop.dto.oa.DocumentStatsDTO;
import com.petshop.entity.OaDocument;

import java.util.List;

/**
 * 公文管理服务接口
 * 功能：公文发布、编辑、删除、查询、阅读记录、统计
 */
public interface OaDocumentService extends IService<OaDocument> {
    
    /**
     * 创建公文
     *
     * @param request 公文创建请求
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @return 公文 ID
     */
    Long createDocument(OaDocumentRequest request, Long merchantId, Long userId);
    
    /**
     * 更新公文
     *
     * @param documentId 公文 ID
     * @param request 公文更新请求
     * @param userId 用户 ID
     * @return 是否更新成功
     */
    boolean updateDocument(Long documentId, OaDocumentRequest request, Long userId);
    
    /**
     * 发布公文
     *
     * @param documentId 公文 ID
     * @param userId 用户 ID
     * @return 是否发布成功
     */
    boolean publishDocument(Long documentId, Long userId);
    
    /**
     * 删除公文
     *
     * @param documentId 公文 ID
     * @param userId 用户 ID
     * @return 是否删除成功
     */
    boolean deleteDocument(Long documentId, Long userId);
    
    /**
     * 阅读公文
     *
     * @param documentId 公文 ID
     * @param userId 用户 ID
     * @return 是否阅读成功
     */
    boolean readDocument(Long documentId, Long userId);
    
    /**
     * 确认公文
     *
     * @param documentId 公文 ID
     * @param userId 用户 ID
     * @return 是否确认成功
     */
    boolean confirmDocument(Long documentId, Long userId);
    
    /**
     * 获取我的公文
     *
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @param status 公文状态
     * @return 公文列表
     */
    List<OaDocumentDTO> getMyDocuments(Long merchantId, Long userId, String status);
    
    /**
     * 获取已发布的公文
     *
     * @param merchantId 商家 ID
     * @return 公文列表
     */
    List<OaDocumentDTO> getPublishedDocuments(Long merchantId);
    
    /**
     * 获取公文详情
     *
     * @param documentId 公文 ID
     * @param userId 用户 ID
     * @return 公文详情
     */
    OaDocumentDTO getDocumentDetail(Long documentId, Long userId);
    
    /**
     * 获取阅读人数
     *
     * @param documentId 公文 ID
     * @return 阅读人数
     */
    int getReadCount(Long documentId);
    
    /**
     * 获取确认人数
     *
     * @param documentId 公文 ID
     * @return 确认人数
     */
    int getConfirmationCount(Long documentId);
    
    /**
     * 获取未读公文数量
     *
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @return 未读公文数量
     */
    int getUnreadCount(Long merchantId, Long userId);
    
    /**
     * 生成提醒
     */
    void generateReminders();
    
    /**
     * 获取公文列表（平台端）
     *
     * @param status 公文状态
     * @param type 公文类型
     * @param keyword 搜索关键字
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 公文列表
     */
    List<OaDocumentDTO> getDocumentList(String status, String type, String keyword, 
                                        java.time.LocalDate startDate, java.time.LocalDate endDate);
    
    /**
     * 获取阅读记录列表
     *
     * @param documentId 公文 ID
     * @param confirmed 是否已确认
     * @return 阅读记录列表
     */
    List<DocumentReadDTO> getDocumentReads(Long documentId, Boolean confirmed);
    
    /**
     * 获取未确认人数
     *
     * @param documentId 公文 ID
     * @return 未确认人数
     */
    int getUnconfirmedCount(Long documentId);
    
    /**
     * 获取概览统计
     *
     * @return 概览统计数据
     */
    DocumentStatsDTO getOverviewStats();
    
    /**
     * 获取趋势统计
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param type 统计类型（day/week/month）
     * @return 趋势统计数据
     */
    java.util.Map<String, Object> getTrendStats(java.time.LocalDate startDate, 
                                                  java.time.LocalDate endDate, 
                                                  String type);
}
