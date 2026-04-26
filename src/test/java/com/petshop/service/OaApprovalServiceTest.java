package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
// 由于项目编译问题，暂时注释掉相关导入
// import com.petshop.dto.OaApprovalDTO;
// import com.petshop.dto.OaApprovalRequest;
import com.petshop.entity.OaApproval;
import com.petshop.entity.OaApprovalNode;
import com.petshop.entity.OaApprovalRecord;
import com.petshop.entity.OaReminder;
import com.petshop.exception.BusinessException;
// import com.petshop.mapper.OaApprovalMapper;
// import com.petshop.mapper.OaApprovalNodeMapper;
// import com.petshop.mapper.OaApprovalRecordMapper;
// import com.petshop.mapper.OaReminderMapper;
// import com.petshop.service.impl.OaApprovalServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("OaApprovalService 单元测试")
class OaApprovalServiceTest {

    @Mock
    private OaApprovalMapper approvalMapper;

    @Mock
    private OaApprovalNodeMapper approvalNodeMapper;

    @Mock
    private OaApprovalRecordMapper approvalRecordMapper;

    @Mock
    private OaReminderMapper reminderMapper;

    @InjectMocks
    private OaApprovalServiceImpl approvalService;

    private OaApproval testApproval;
    private OaApprovalRequest testRequest;

    @BeforeEach
    void setUp() {
        testApproval = new OaApproval();
        testApproval.setId(1L);
        testApproval.setMerchantId(1L);
        testApproval.setCreatorId(1L);
        testApproval.setTitle("测试审批");
        testApproval.setType("leave");
        testApproval.setStatus("pending");
        testApproval.setCurrentNode(1);
        testApproval.setCreatedAt(LocalDateTime.now());
        testApproval.setUpdatedAt(LocalDateTime.now());

        testRequest = new OaApprovalRequest();
        testRequest.setTitle("测试审批");
        testRequest.setType("leave");
        testRequest.setReason("测试原因");
    }

    @Nested
    @DisplayName("创建审批功能测试")
    class CreateApprovalTests {

        @Test
        @DisplayName("正常创建审批 - 无审批节点")
        void testCreateApproval_Success_NoNodes() {
            when(approvalMapper.insert(any(OaApproval.class))).thenReturn(1);
            when(approvalRecordMapper.insert(any(OaApprovalRecord.class))).thenReturn(1);

            Long result = approvalService.createApproval(testRequest, 1L, 1L);

            assertNotNull(result);
            assertTrue(result > 0);
            verify(approvalMapper).insert(any(OaApproval.class));
            verify(approvalRecordMapper).insert(any(OaApprovalRecord.class));
        }

        @Test
        @DisplayName("创建审批 - 有审批节点")
        void testCreateApproval_WithNodes() {
            OaApprovalRequest.NodeConfig nodeConfig = new OaApprovalRequest.NodeConfig();
            nodeConfig.setNodeType("user");
            nodeConfig.setNodeApprover(2L);
            testRequest.setNodes(Arrays.asList(nodeConfig));

            when(approvalMapper.insert(any(OaApproval.class))).thenReturn(1);
            when(approvalNodeMapper.insert(any(OaApprovalNode.class))).thenReturn(1);
            when(approvalRecordMapper.insert(any(OaApprovalRecord.class))).thenReturn(1);

            Long result = approvalService.createApproval(testRequest, 1L, 1L);

            assertNotNull(result);
            verify(approvalNodeMapper).insert(any(OaApprovalNode.class));
        }

        @Test
        @DisplayName("创建审批 - 状态应为 pending")
        void testCreateApproval_DefaultStatusIsPending() {
            when(approvalMapper.insert(any(OaApproval.class))).thenReturn(1);
            when(approvalRecordMapper.insert(any(OaApprovalRecord.class))).thenReturn(1);

            Long result = approvalService.createApproval(testRequest, 1L, 1L);

            ArgumentCaptor<OaApproval> approvalCaptor = ArgumentCaptor.forClass(OaApproval.class);
            verify(approvalMapper).insert(approvalCaptor.capture());
            
            OaApproval captured = approvalCaptor.getValue();
            assertEquals("pending", captured.getStatus());
            assertEquals(1, captured.getCurrentNode());
        }
    }

    @Nested
    @DisplayName("审批通过功能测试")
    class ApproveTests {

        @Test
        @DisplayName("审批通过 - 成功")
        void testApprove_Success() {
            when(approvalMapper.selectById(1L)).thenReturn(testApproval);
            when(approvalNodeMapper.findCurrentNode(1L)).thenReturn(null);
            when(approvalMapper.updateById(any(OaApproval.class))).thenReturn(1);

            boolean result = approvalService.approve(1L, 1L, "同意");

            assertTrue(result);
            verify(approvalMapper).updateById(any(OaApproval.class));
        }

        @Test
        @DisplayName("审批通过 - 审批不存在")
        void testApprove_ApprovalNotFound() {
            when(approvalMapper.selectById(999L)).thenReturn(null);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> approvalService.approve(999L, 1L, "同意")
            );

            assertEquals("审批不存在", exception.getMessage());
        }

        @Test
        @DisplayName("审批通过 - 审批已完成")
        void testApprove_AlreadyCompleted() {
            testApproval.setStatus("approved");
            when(approvalMapper.selectById(1L)).thenReturn(testApproval);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> approvalService.approve(1L, 1L, "同意")
            );

            assertEquals("审批已完成或已取消", exception.getMessage());
        }

        @Test
        @DisplayName("审批通过 - 不是当前节点审批人")
        void testApprove_NotCurrentApprover() {
            OaApprovalNode currentNode = new OaApprovalNode();
            currentNode.setId(1L);
            currentNode.setApprovalId(1L);
            currentNode.setNodeApprover(2L);
            currentNode.setNodeStatus("pending");

            when(approvalMapper.selectById(1L)).thenReturn(testApproval);
            when(approvalNodeMapper.findCurrentNode(1L)).thenReturn(currentNode);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> approvalService.approve(1L, 1L, "同意")
            );

            assertEquals("您不是当前节点的审批人", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("审批拒绝功能测试")
    class RejectTests {

        @Test
        @DisplayName("审批拒绝 - 成功")
        void testReject_Success() {
            when(approvalMapper.selectById(1L)).thenReturn(testApproval);
            when(approvalMapper.updateById(any(OaApproval.class))).thenReturn(1);
            when(approvalRecordMapper.insert(any(OaApprovalRecord.class))).thenReturn(1);

            boolean result = approvalService.reject(1L, 1L, "拒绝原因");

            assertTrue(result);
            verify(approvalMapper).updateById(any(OaApproval.class));
        }

        @Test
        @DisplayName("审批拒绝 - 审批不存在")
        void testReject_ApprovalNotFound() {
            when(approvalMapper.selectById(999L)).thenReturn(null);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> approvalService.reject(999L, 1L, "拒绝原因")
            );

            assertEquals("审批不存在", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("撤回审批功能测试")
    class WithdrawTests {

        @Test
        @DisplayName("撤回审批 - 成功")
        void testWithdraw_Success() {
            when(approvalMapper.selectById(1L)).thenReturn(testApproval);
            when(approvalMapper.updateById(any(OaApproval.class))).thenReturn(1);
            when(approvalRecordMapper.insert(any(OaApprovalRecord.class))).thenReturn(1);

            boolean result = approvalService.withdraw(1L, 1L);

            assertTrue(result);
            verify(approvalMapper).updateById(any(OaApproval.class));
        }

        @Test
        @DisplayName("撤回审批 - 审批不存在")
        void testWithdraw_ApprovalNotFound() {
            when(approvalMapper.selectById(999L)).thenReturn(null);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> approvalService.withdraw(999L, 1L)
            );

            assertEquals("审批不存在", exception.getMessage());
        }

        @Test
        @DisplayName("撤回审批 - 不是创建者")
        void testWithdraw_NotCreator() {
            testApproval.setCreatorId(2L);
            when(approvalMapper.selectById(1L)).thenReturn(testApproval);

            BusinessException exception = assertThrows(
                BusinessException.class,
                () -> approvalService.withdraw(1L, 1L)
            );

            assertEquals("只有创建者才能撤回", exception.getMessage());
        }
    }

    @Nested
    @DisplayName("查询审批功能测试")
    class QueryTests {

        @Test
        @DisplayName("获取我的审批列表")
        void testGetMyApprovals() {
            List<OaApproval> approvals = Arrays.asList(testApproval);
            when(approvalMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(approvals);

            List<OaApprovalDTO> result = approvalService.getMyApprovals(1L, 1L, "pending");

            assertNotNull(result);
            assertFalse(result.isEmpty());
            verify(approvalMapper).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("获取待审批列表")
        void testGetPendingApprovals() {
            List<OaApproval> approvals = Arrays.asList(testApproval);
            when(approvalMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(approvals);

            List<OaApprovalDTO> result = approvalService.getPendingApprovals(1L, 1L);

            assertNotNull(result);
            verify(approvalMapper).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("获取审批详情")
        void testGetApprovalDetail() {
            when(approvalMapper.selectById(1L)).thenReturn(testApproval);

            OaApprovalDTO result = approvalService.getApprovalDetail(1L, 1L);

            assertNotNull(result);
            assertEquals("测试审批", result.getTitle());
        }

        @Test
        @DisplayName("获取待审批数量")
        void testGetPendingCount() {
            when(approvalMapper.selectCount(any(LambdaQueryWrapper.class))).thenReturn(5);

            int count = approvalService.getPendingCount(1L, 1L);

            assertEquals(5, count);
        }
    }

    @Nested
    @DisplayName("生成提醒功能测试")
    class GenerateRemindersTests {

        @Test
        @DisplayName("生成审批提醒")
        void testGenerateReminders() {
            OaApprovalNode node = new OaApprovalNode();
            node.setId(1L);
            node.setApprovalId(1L);
            node.setNodeApprover(2L);
            node.setNodeStatus("pending");

            when(approvalNodeMapper.selectList(any(LambdaQueryWrapper.class)))
                .thenReturn(Arrays.asList(node));
            when(approvalMapper.selectById(1L)).thenReturn(testApproval);
            when(reminderMapper.insert(any(OaReminder.class))).thenReturn(1);

            approvalService.generateReminders();

            verify(reminderMapper).insert(any(OaReminder.class));
        }
    }
}
