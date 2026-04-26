package com.petshop.integration.oa;

import com.petshop.entity.*;

import java.time.LocalDateTime;

/**
 * OA 集成测试数据工厂
 * 用于创建测试所需的实体数据
 */
public class OaTestDataFactory {

    /**
     * 创建测试审批
     */
    public static OaApproval createTestApproval(Long merchantId, Long creatorId) {
        OaApproval approval = new OaApproval();
        approval.setMerchantId(merchantId);
        approval.setCreatorId(creatorId);
        approval.setTitle("测试审批-" + System.currentTimeMillis());
        approval.setType("leave");
        approval.setReason("测试原因");
        approval.setStatus("pending");
        approval.setCurrentNode(1);
        approval.setCreatedAt(LocalDateTime.now());
        approval.setUpdatedAt(LocalDateTime.now());
        return approval;
    }

    /**
     * 创建测试任务
     */
    public static OaTask createTestTask(Long merchantId, Long creatorId) {
        OaTask task = new OaTask();
        task.setMerchantId(merchantId);
        task.setCreatorId(creatorId.intValue());
        task.setTitle("测试任务-" + System.currentTimeMillis());
        task.setDescription("测试任务描述");
        task.setStatus("pending");
        task.setPriority("medium");
        task.setProgress(0);
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        return task;
    }

    /**
     * 创建测试会议
     */
    public static OaMeeting createTestMeeting(Long merchantId, Long organizerId) {
        OaMeeting meeting = new OaMeeting();
        meeting.setMerchantId(merchantId);
        meeting.setOrganizerId(organizerId.intValue());
        meeting.setTheme("测试会议-" + System.currentTimeMillis());
        meeting.setLocation("会议室 A");
        meeting.setStartTime(LocalDateTime.now().plusDays(1));
        meeting.setEndTime(LocalDateTime.now().plusDays(1).plusHours(2));
        meeting.setStatus("scheduled");
        meeting.setCreatedAt(LocalDateTime.now());
        meeting.setUpdatedAt(LocalDateTime.now());
        return meeting;
    }

    /**
     * 创建测试公文
     */
    public static OaDocument createTestDocument(Long merchantId, Long publisherId) {
        OaDocument document = new OaDocument();
        document.setMerchantId(merchantId);
        document.setPublisherId(publisherId.intValue());
        document.setTitle("测试公文-" + System.currentTimeMillis());
        document.setType("notice");
        document.setContent("测试公文内容");
        document.setStatus("draft");
        document.setReadCount(0);
        document.setCreatedAt(LocalDateTime.now());
        document.setUpdatedAt(LocalDateTime.now());
        return document;
    }

    /**
     * 创建测试审批节点
     */
    public static OaApprovalNode createTestApprovalNode(Long approvalId, Integer nodeOrder, Long approverId) {
        OaApprovalNode node = new OaApprovalNode();
        node.setApprovalId(approvalId);
        node.setNodeOrder(nodeOrder);
        node.setNodeType("user");
        node.setNodeApprover(approverId);
        node.setNodeStatus("pending");
        node.setCreatedAt(LocalDateTime.now());
        node.setUpdatedAt(LocalDateTime.now());
        return node;
    }

    /**
     * 创建测试审批记录
     */
    public static OaApprovalRecord createTestApprovalRecord(Long approvalId, Long nodeId, Long operatorId, String action) {
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(approvalId);
        record.setNodeId(nodeId);
        record.setAction(action);
        record.setOperatorId(operatorId);
        record.setComment("测试评论");
        record.setCreatedAt(LocalDateTime.now());
        return record;
    }

    /**
     * 创建测试任务日志
     */
    public static OaTaskLog createTestTaskLog(Long taskId, Long operatorId, String action) {
        OaTaskLog log = new OaTaskLog();
        log.setTaskId(taskId);
        log.setLogType("test");
        log.setOperatorId(operatorId.intValue());
        log.setContent("测试操作：" + action);
        log.setCreatedAt(LocalDateTime.now());
        return log;
    }

    /**
     * 创建测试提醒
     */
    public static OaReminder createTestReminder(Long receiverId, String type, Long relatedId) {
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(receiverId.intValue());
        reminder.setType(type);
        reminder.setRelatedType("TEST");
        reminder.setRelatedId(relatedId);
        reminder.setTitle("测试提醒");
        reminder.setContent("测试提醒内容");
        reminder.setSenderId(1);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        return reminder;
    }
}
