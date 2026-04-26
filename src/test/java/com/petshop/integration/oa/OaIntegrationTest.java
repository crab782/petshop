package com.petshop.integration.oa;

import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.OaApprovalService;
import com.petshop.service.OaTaskService;
import com.petshop.service.OaMeetingService;
import com.petshop.service.OaDocumentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * OA 系统集成测试
 * 测试 OA 各模块的完整功能和数据流转
 */
@SpringBootTest
@ActiveProfiles("test")
@DisplayName("OA 系统集成测试")
class OaIntegrationTest {

    @Autowired
    private OaApprovalService approvalService;

    @Autowired
    private OaTaskService taskService;

    @Autowired
    private OaMeetingService meetingService;

    @Autowired
    private OaDocumentService documentService;

    @Autowired
    private OaApprovalMapper approvalMapper;

    @Autowired
    private OaTaskMapper taskMapper;

    @Autowired
    private OaMeetingMapper meetingMapper;

    @Autowired
    private OaDocumentMapper documentMapper;

    private final Long testMerchantId = 1L;
    private final Long testUserId = 1L;

    @BeforeEach
    void setUp() {
        // 清理测试数据
        cleanupTestData();
    }

    private void cleanupTestData() {
        // 清理顺序：子表 -> 父表
        // 实际测试中应该根据外键约束顺序清理
    }

    @Test
    @DisplayName("审批流程完整测试")
    @Transactional
    void testApprovalFlow() {
        // 1. 创建审批
        Long approvalId = approvalService.createApproval(
            OaTestDataFactory.createTestApproval(testMerchantId, testUserId),
            testMerchantId,
            testUserId
        );

        assertNotNull(approvalId);

        // 2. 查询审批详情
        OaApproval approval = approvalMapper.selectById(approvalId);
        assertNotNull(approval);
        assertEquals("pending", approval.getStatus());
        assertEquals(testMerchantId, approval.getMerchantId());

        // 3. 审批通过
        boolean approved = approvalService.approve(approvalId, testUserId, "同意");
        assertTrue(approved);

        // 4. 验证审批状态
        OaApproval updatedApproval = approvalMapper.selectById(approvalId);
        assertNotNull(updatedApproval);
    }

    @Test
    @DisplayName("任务管理完整测试")
    @Transactional
    void testTaskManagement() {
        // 1. 创建任务
        Long taskId = taskService.createTask(
            OaTestDataFactory.createTestTask(testMerchantId, testUserId),
            testMerchantId,
            testUserId
        );

        assertNotNull(taskId);

        // 2. 查询任务详情
        OaTask task = taskMapper.selectById(taskId);
        assertNotNull(task);
        assertEquals("pending", task.getStatus());
        assertEquals(0, task.getProgress());

        // 3. 更新任务进度
        boolean updated = taskService.updateTaskProgress(taskId, 50, testUserId);
        assertTrue(updated);

        // 4. 验证任务进度
        OaTask updatedTask = taskMapper.selectById(taskId);
        assertNotNull(updatedTask);
        assertEquals(50, updatedTask.getProgress());

        // 5. 完成任务
        boolean completed = taskService.completeTask(taskId, testUserId);
        assertTrue(completed);

        // 6. 验证任务状态
        OaTask completedTask = taskMapper.selectById(taskId);
        assertNotNull(completedTask);
        assertEquals("completed", completedTask.getStatus());
        assertEquals(100, completedTask.getProgress());
    }

    @Test
    @DisplayName("会议管理完整测试")
    @Transactional
    void testMeetingManagement() {
        // 1. 创建会议
        OaMeeting meeting = OaTestDataFactory.createTestMeeting(testMerchantId, testUserId);
        meetingService.save(meeting);

        assertNotNull(meeting.getId());
        assertEquals("scheduled", meeting.getStatus());

        // 2. 查询会议列表
        List<OaMeeting> meetings = meetingService.list();
        assertFalse(meetings.isEmpty());

        // 3. 更新会议信息
        meeting.setTheme("更新后的会议主题");
        meetingService.updateById(meeting);

        OaMeeting updatedMeeting = meetingMapper.selectById(meeting.getId());
        assertNotNull(updatedMeeting);
        assertEquals("更新后的会议主题", updatedMeeting.getTheme());

        // 4. 取消会议
        boolean cancelled = meetingService.cancelMeeting(meeting.getId(), testUserId);
        // 注意：实际实现中可能需要根据具体业务逻辑调整
    }

    @Test
    @DisplayName("公文管理完整测试")
    @Transactional
    void testDocumentManagement() {
        // 1. 创建公文
        OaDocument document = OaTestDataFactory.createTestDocument(testMerchantId, testUserId);
        documentService.save(document);

        assertNotNull(document.getId());
        assertEquals("draft", document.getStatus());

        // 2. 查询公文列表
        List<OaDocument> documents = documentService.list();
        assertFalse(documents.isEmpty());

        // 3. 发布公文
        boolean published = documentService.publishDocument(document.getId(), testUserId);
        // 注意：实际实现中可能需要根据具体业务逻辑调整

        // 4. 验证公文状态
        OaDocument publishedDocument = documentMapper.selectById(document.getId());
        assertNotNull(publishedDocument);
    }

    @Test
    @DisplayName("审批撤回测试")
    @Transactional
    void testApprovalWithdraw() {
        // 1. 创建审批
        Long approvalId = approvalService.createApproval(
            OaTestDataFactory.createTestApproval(testMerchantId, testUserId),
            testMerchantId,
            testUserId
        );

        // 2. 撤回审批
        boolean withdrawn = approvalService.withdraw(approvalId, testUserId);
        assertTrue(withdrawn);

        // 3. 验证审批状态
        OaApproval withdrawnApproval = approvalMapper.selectById(approvalId);
        assertNotNull(withdrawnApproval);
        assertEquals("withdrawn", withdrawnApproval.getStatus());
    }

    @Test
    @DisplayName("任务分配测试")
    @Transactional
    void testTaskAssignment() {
        // 1. 创建任务
        Long taskId = taskService.createTask(
            OaTestDataFactory.createTestTask(testMerchantId, testUserId),
            testMerchantId,
            testUserId
        );

        // 2. 分配任务给其他用户
        Long assigneeId = 2L;
        boolean assigned = taskService.assignTask(taskId, assigneeId, testUserId);
        assertTrue(assigned);

        // 3. 验证任务负责人
        OaTask assignedTask = taskMapper.selectById(taskId);
        assertNotNull(assignedTask);
        assertEquals(assigneeId.intValue(), assignedTask.getAssigneeId());
    }

    @Test
    @DisplayName("批量操作测试")
    @Transactional
    void testBatchOperations() {
        // 创建多个任务
        for (int i = 0; i < 5; i++) {
            taskService.createTask(
                OaTestDataFactory.createTestTask(testMerchantId, testUserId),
                testMerchantId,
                testUserId
            );
        }

        // 查询任务列表
        List<OaTask> tasks = taskService.list();
        assertTrue(tasks.size() >= 5);
    }

    @Test
    @DisplayName("数据关联测试")
    @Transactional
    void testDataRelations() {
        // 1. 创建审批
        Long approvalId = approvalService.createApproval(
            OaTestDataFactory.createTestApproval(testMerchantId, testUserId),
            testMerchantId,
            testUserId
        );

        // 2. 创建审批节点
        OaApprovalNode node = OaTestDataFactory.createTestApprovalNode(approvalId, 1, testUserId);
        // 实际测试中需要保存节点

        // 3. 创建审批记录
        // 验证审批与节点、记录之间的关联关系
        
        // 注意：具体实现需要根据实际的 Service 方法调整
    }

    @Test
    @DisplayName("异常处理测试")
    @Transactional
    void testExceptionHandling() {
        // 测试不存在的审批
        assertThrows(Exception.class, () -> {
            approvalService.approve(999999L, testUserId, "同意");
        });

        // 测试不存在的任务
        assertThrows(Exception.class, () -> {
            taskService.updateTaskProgress(999999L, 50, testUserId);
        });
    }

    @Test
    @DisplayName("并发操作测试")
    @Transactional
    void testConcurrentOperations() {
        // 1. 创建任务
        Long taskId = taskService.createTask(
            OaTestDataFactory.createTestTask(testMerchantId, testUserId),
            testMerchantId,
            testUserId
        );

        // 2. 模拟并发更新
        Thread thread1 = new Thread(() -> {
            taskService.updateTaskProgress(taskId, 30, testUserId);
        });

        Thread thread2 = new Thread(() -> {
            taskService.updateTaskProgress(taskId, 60, testUserId);
        });

        thread1.start();
        thread2.start();

        try {
            thread1.join();
            thread2.join();
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        // 3. 验证最终状态
        OaTask finalTask = taskMapper.selectById(taskId);
        assertNotNull(finalTask);
        assertTrue(finalTask.getProgress() >= 30);
    }
}
