package com.petshop.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.controller.admin.OaApprovalController;
import com.petshop.controller.admin.OaDocumentController;
import com.petshop.controller.admin.OaMaterialController;
import com.petshop.controller.admin.OaMeetingController;
import com.petshop.controller.admin.OaTaskController;
import com.petshop.controller.admin.oa.ActivityController;
import com.petshop.controller.admin.oa.AnnouncementController;
import com.petshop.controller.admin.oa.LogController;
import com.petshop.controller.admin.oa.NotificationController;
import com.petshop.controller.admin.oa.RoleController;
import com.petshop.dto.OaDocumentDTO;
import com.petshop.dto.oa.DocumentStatsDTO;
import com.petshop.entity.Activity;
import com.petshop.entity.Announcement;
import com.petshop.entity.Notification;
import com.petshop.entity.OaOperationLog;
import com.petshop.entity.OaMaterialCategory;
import com.petshop.entity.Permission;
import com.petshop.entity.Role;
import com.petshop.mapper.PermissionMapper;
import com.petshop.service.ActivityService;
import com.petshop.service.AnnouncementService;
import com.petshop.service.NotificationService;
import com.petshop.service.OaApprovalInstanceService;
import com.petshop.service.OaApprovalProcessService;
import com.petshop.service.OaApprovalService;
import com.petshop.service.OaDocumentService;
import com.petshop.service.OaMaterialCategoryService;
import com.petshop.service.OaMaterialService;
import com.petshop.service.OaMeetingRoomService;
import com.petshop.service.OaMeetingService;
import com.petshop.service.OaOperationLogService;
import com.petshop.service.OaTaskService;
import com.petshop.service.RoleService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("OA 平台端控制器单元测试")
class OaAdminControllersTest {

    @Mock private OaApprovalProcessService processService;
    @Mock private OaApprovalInstanceService instanceService;
    @Mock private OaApprovalService approvalService;
    @Mock private OaDocumentService documentService;
    @Mock private OaMaterialCategoryService materialCategoryService;
    @Mock private OaMaterialService materialService;
    @Mock private OaMeetingRoomService meetingRoomService;
    @Mock private OaMeetingService meetingService;
    @Mock private OaTaskService taskService;
    @Mock private ActivityService activityService;
    @Mock private AnnouncementService announcementService;
    @Mock private NotificationService notificationService;
    @Mock private RoleService roleService;
    @Mock private PermissionMapper permissionMapper;
    @Mock private OaOperationLogService logService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();
        mockMvc = MockMvcBuilders.standaloneSetup(
                        new OaApprovalController(processService, instanceService, approvalService),
                        new OaDocumentController(documentService),
                        new OaMaterialController(materialCategoryService, materialService),
                        new OaMeetingController(meetingRoomService, meetingService),
                        new OaTaskController(taskService),
                        new ActivityController(activityService),
                        new AnnouncementController(announcementService),
                        new NotificationController(notificationService),
                        new RoleController(roleService, permissionMapper),
                        new LogController(logService))
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .build();
    }

    @Nested
    @DisplayName("OaApprovalController")
    class ApprovalTests {

        @Test
        @DisplayName("创建审批流程返回 200 与流程 ID")
        void createProcessReturnsId() throws Exception {
            // Arrange
            when(processService.createProcess(any(), eq(0))).thenReturn(7);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/approval/process")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"请假流程\",\"type\":\"leave\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.message").value("success"))
                    .andExpect(jsonPath("$.data").value(7));
            verify(processService).createProcess(any(), eq(0));
        }

        @Test
        @DisplayName("创建审批流程缺少 name 返回 400 且不调用服务")
        void createProcessMissingNameReturns400() throws Exception {
            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/approval/process")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"type\":\"leave\"}"))
                    .andExpect(status().isBadRequest());
            verifyNoInteractions(processService);
        }

        @Test
        @DisplayName("流程列表 active=true 优先查询启用流程")
        void processListActiveCallsActiveService() throws Exception {
            // Arrange
            when(processService.getAllActiveProcesses()).thenReturn(List.of());

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/approval/process/list")
                            .param("type", "leave").param("active", "true"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray());
            verify(processService).getAllActiveProcesses();
        }

        @Test
        @DisplayName("审批统计按服务返回数组组装 pending/approved/created 数量")
        void approvalStatsMapsArray() throws Exception {
            // Arrange
            when(instanceService.getApprovalStats(0)).thenReturn(new int[]{3, 4, 5});

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/approval/stats"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.pendingCount").value(3))
                    .andExpect(jsonPath("$.data.approvedCount").value(4))
                    .andExpect(jsonPath("$.data.createdCount").value(5));
        }

        @Test
        @DisplayName("审批通过透传 approvalId 与意见给 instanceService")
        void approveDelegatesToInstanceService() throws Exception {
            // Arrange
            when(instanceService.approve(10, 0, "同意")).thenReturn(false);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/approval/action/approve")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"approvalId\":10,\"nodeId\":1,\"action\":\"APPROVE\",\"status\":\"APPROVED\",\"opinion\":\"同意\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").value(false));
            verify(instanceService).approve(10, 0, "同意");
        }
    }

    @Nested
    @DisplayName("OaDocumentController")
    class DocumentTests {

        @Test
        @DisplayName("创建公文返回固定消息与文档 ID")
        void createDocumentReturnsMessageAndId() throws Exception {
            // Arrange
            when(documentService.createDocument(any(), eq(0L), eq(0L))).thenReturn(99L);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/document")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"title\":\"通知\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("公文创建成功"))
                    .andExpect(jsonPath("$.data").value(99));
            verify(documentService).createDocument(any(), eq(0L), eq(0L));
        }

        @Test
        @DisplayName("公文阅读统计返回读取/确认/未确认计数")
        void documentStatsReturnsCounts() throws Exception {
            // Arrange
            when(documentService.getReadCount(5L)).thenReturn(10);
            when(documentService.getConfirmationCount(5L)).thenReturn(6);
            when(documentService.getUnconfirmedCount(5L)).thenReturn(4);

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/document/5/stats"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.readCount").value(10))
                    .andExpect(jsonPath("$.data.confirmCount").value(6))
                    .andExpect(jsonPath("$.data.unconfirmedCount").value(4));
        }

        @Test
        @DisplayName("公文趋势统计缺少必填日期参数返回 400")
        void documentTrendMissingDatesReturns400() throws Exception {
            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/document/stats/trend"))
                    .andExpect(status().isBadRequest());
            verifyNoInteractions(documentService);
        }

        @Test
        @DisplayName("公文概览统计透传服务 DTO")
        void overviewStatsReturnsDto() throws Exception {
            // Arrange
            DocumentStatsDTO dto = new DocumentStatsDTO();
            when(documentService.getOverviewStats()).thenReturn(dto);

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/document/stats/overview"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
        }
    }

    @Nested
    @DisplayName("OaMaterialController")
    class MaterialTests {

        @Test
        @DisplayName("资料分类创建返回分类 ID 与固定消息")
        void createCategoryReturnsId() throws Exception {
            // Arrange
            when(materialCategoryService.createCategory(eq("制度"), eq(0), any(), any(), eq(1))).thenReturn(5L);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/material/category")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"categoryName\":\"制度\",\"categoryCode\":\"rule\",\"parentId\":0,\"sort\":1}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("资料分类创建成功"))
                    .andExpect(jsonPath("$.data").value(5));
        }

        @Test
        @DisplayName("资料下载服务返回 false 时给出下载失败提示")
        void downloadFailureReturnsFailureMessage() throws Exception {
            // Arrange
            when(materialService.downloadMaterial(1L, 0L)).thenReturn(false);

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/material/1/download"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.downloadUrl").value("/api/admin/oa/material/1/file"))
                    .andExpect(jsonPath("$.data.message").value("下载失败"));
        }

        @Test
        @DisplayName("资料上传转发 multipart 文件与公开权限")
        void uploadMaterialDelegatesMultipart() throws Exception {
            // Arrange
            when(materialService.uploadMaterial(any(), eq("制度"), eq("desc"), eq("public"), eq(0L), eq(0L)))
                    .thenReturn(8L);
            MockMultipartFile file = new MockMultipartFile("file", "a.txt", "text/plain", "hi".getBytes());

            // Act & Assert
            mockMvc.perform(multipart("/api/admin/oa/material/upload").file(file)
                            .param("title", "制度").param("description", "desc").param("isPublic", "true"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("资料上传成功"))
                    .andExpect(jsonPath("$.data").value(8));
            verify(materialService).uploadMaterial(any(), eq("制度"), eq("desc"), eq("public"), eq(0L), eq(0L));
        }

        @Test
        @DisplayName("分类树把实体映射为 DTO 列表")
        void categoryTreeMapsEntities() throws Exception {
            // Arrange
            OaMaterialCategory category = new OaMaterialCategory();
            category.setId(1);
            category.setName("制度");
            when(materialCategoryService.getActiveCategoryTree()).thenReturn(List.of(category));

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/material/category/tree"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data[0].categoryName").value("制度"));
        }
    }

    @Nested
    @DisplayName("OaMeetingController")
    class MeetingTests {

        @Test
        @DisplayName("创建会议室返回 ID 与固定消息")
        void createRoomReturnsId() throws Exception {
            // Arrange
            when(meetingRoomService.createMeetingRoom(any(), eq(0L), eq(0L))).thenReturn(6);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/meeting/room")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"一号会议室\",\"location\":\"1F\",\"capacity\":10,\"status\":1}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("会议室创建成功"))
                    .andExpect(jsonPath("$.data").value(6));
        }

        @Test
        @DisplayName("会议室列表 available=true 调用可用会议室查询")
        void roomListAvailableDelegates() throws Exception {
            // Arrange
            when(meetingRoomService.getAvailableMeetingRooms()).thenReturn(List.of());

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/meeting/room/list").param("available", "true"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray());
            verify(meetingRoomService).getAvailableMeetingRooms();
        }

        @Test
        @DisplayName("会议签到返回固定成功消息并透传会议 ID")
        void checkInDelegates() throws Exception {
            // Arrange
            when(meetingService.checkIn(3L, 0L)).thenReturn(false);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/meeting/3/checkin")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"meetingId\":3,\"attendeeId\":1}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("签到成功"))
                    .andExpect(jsonPath("$.data").value(false));
            verify(meetingService).checkIn(3L, 0L);
        }

        @Test
        @DisplayName("会议统计缺少日期参数返回 400")
        void statsMissingDatesReturns400() throws Exception {
            mockMvc.perform(get("/api/admin/oa/meeting/stats"))
                    .andExpect(status().isBadRequest());
        }

        @Test
        @DisplayName("会议列表带日期范围时按区间查询")
        void listWithRangeUsesRangeQuery() throws Exception {
            // Arrange
            when(meetingService.getMeetingsInRange(eq(0L), eq(0L), any(LocalDateTime.class), any(LocalDateTime.class)))
                    .thenReturn(List.of());

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/meeting/list")
                            .param("startDate", "2026-01-01").param("endDate", "2026-01-31"))
                    .andExpect(status().isOk());
            verify(meetingService).getMeetingsInRange(eq(0L), eq(0L), eq(LocalDate.of(2026, 1, 1).atStartOfDay()),
                    eq(LocalDate.of(2026, 1, 31).atTime(23, 59, 59)));
        }
    }

    @Nested
    @DisplayName("OaTaskController")
    class TaskTests {

        @Test
        @DisplayName("创建任务返回 ID 与固定消息")
        void createTaskReturnsId() throws Exception {
            // Arrange
            when(taskService.createTask(any(), eq(0L), eq(0L))).thenReturn(11L);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/task")
                            .contentType(MediaType.APPLICATION_JSON).content("{}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("任务创建成功"))
                    .andExpect(jsonPath("$.data").value(11));
        }

        @Test
        @DisplayName("更新任务进度透传进度与说明")
        void updateProgressDelegates() throws Exception {
            // Arrange
            when(taskService.updateProgress(2L, 50, "完成一半", 0L)).thenReturn(true);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/task/2/progress")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"taskId\":2,\"progress\":50,\"progressDescription\":\"完成一半\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("进度更新成功"))
                    .andExpect(jsonPath("$.data").value(true));
            verify(taskService).updateProgress(2L, 50, "完成一半", 0L);
        }

        @Test
        @DisplayName("任务进度缺少说明返回 400")
        void progressMissingDescriptionReturns400() throws Exception {
            mockMvc.perform(post("/api/admin/oa/task/2/progress")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"taskId\":2,\"progress\":50}"))
                    .andExpect(status().isBadRequest());
            verifyNoInteractions(taskService);
        }

        @Test
        @DisplayName("任务统计只有总数来自服务，其余固定为 0")
        void statsReturnsServiceTotal() throws Exception {
            // Arrange
            when(taskService.getTaskStats(0L, 0L)).thenReturn(9);

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/task/stats"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.total").value(9))
                    .andExpect(jsonPath("$.data.completed").value(0))
                    .andExpect(jsonPath("$.data.inProgress").value(0))
                    .andExpect(jsonPath("$.data.overdue").value(0));
        }
    }

    @Nested
    @DisplayName("ActivityController")
    class ActivityTests {

        @Test
        @DisplayName("创建活动返回实体 ID 与固定消息")
        void createActivityReturnsId() throws Exception {
            // Arrange
            Activity created = new Activity();
            created.setId(12);
            when(activityService.create(any())).thenReturn(created);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/activity")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"团建\",\"type\":\"training\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("活动创建成功"))
                    .andExpect(jsonPath("$.data").value(12));
        }

        @Test
        @DisplayName("活动列表返回分页 Map 结构")
        void activityListReturnsPageMap() throws Exception {
            // Arrange
            Activity activity = new Activity();
            activity.setId(1);
            activity.setName("团建");
            when(activityService.searchActivities(any(), any(), any(), any(), any(), eq(0), eq(10)))
                    .thenReturn(new PageImpl<>(List.of(activity)));

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/activity/list"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.content[0].name").value("团建"))
                    .andExpect(jsonPath("$.data.totalElements").value(1))
                    .andExpect(jsonPath("$.data.number").value(0));
        }

        @Test
        @DisplayName("批量启用调用 batchUpdateStatus 并返回数量")
        void batchEnableReturnsCount() throws Exception {
            // Arrange
            when(activityService.batchUpdateStatus(List.of(1, 2), "enabled")).thenReturn(2);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/activity/batch-enable")
                            .contentType(MediaType.APPLICATION_JSON).content("[1,2]"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("批量启用成功"))
                    .andExpect(jsonPath("$.data").value(2));
        }

        @Test
        @DisplayName("活动统计聚合总/启用/禁用数量与类型分布")
        void activityStatsAggregates() throws Exception {
            // Arrange
            Activity a1 = new Activity();
            a1.setType("training");
            a1.setStatus("enabled");
            Activity a2 = new Activity();
            a2.setType("training");
            a2.setStatus("disabled");
            when(activityService.searchActivities(any(), any(), any(), any(), any(), eq(0), eq(1000)))
                    .thenReturn(new PageImpl<>(List.of(a1, a2)));

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/activity/stats")
                            .param("startDate", "2026-01-01").param("endDate", "2026-12-31"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.totalCount").value(2))
                    .andExpect(jsonPath("$.data.enabledCount").value(1))
                    .andExpect(jsonPath("$.data.disabledCount").value(1))
                    .andExpect(jsonPath("$.data.typeStats.training").value(2));
        }
    }

    @Nested
    @DisplayName("AnnouncementController")
    class AnnouncementTests {

        @Test
        @DisplayName("创建公告返回实体 ID 与固定消息")
        void createAnnouncementReturnsId() throws Exception {
            // Arrange
            Announcement created = new Announcement();
            created.setId(13);
            when(announcementService.create(any())).thenReturn(created);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/announcement")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"title\":\"通知\",\"content\":\"内容\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("公告创建成功"))
                    .andExpect(jsonPath("$.data").value(13));
        }

        @Test
        @DisplayName("发布不存在的公告返回 200 与 data=false")
        void publishMissingReturnsFalse() throws Exception {
            // Arrange
            when(announcementService.findEntityById(999)).thenReturn(null);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/announcement/999/publish"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("公告不存在"))
                    .andExpect(jsonPath("$.data").value(false));
            verify(announcementService, org.mockito.Mockito.never()).publish(999);
        }

        @Test
        @DisplayName("更新公告返回固定成功消息")
        void updateAnnouncementReturnsSuccess() throws Exception {
            mockMvc.perform(put("/api/admin/oa/announcement/1")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"title\":\"新标题\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("公告更新成功"))
                    .andExpect(jsonPath("$.data").value(true));
            verify(announcementService).update(eq(1), any());
        }
    }

    @Nested
    @DisplayName("NotificationController")
    class NotificationTests {

        @Test
        @DisplayName("创建通知保存后返回生成的通知 ID")
        void createNotificationReturnsId() throws Exception {
            // Arrange
            doAnswer(invocation -> {
                Notification n = invocation.getArgument(0);
                n.setId(21);
                return null;
            }).when(notificationService).save(any());

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/notification")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"userId\":1,\"title\":\"提醒\",\"content\":\"内容\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("通知创建成功"))
                    .andExpect(jsonPath("$.data").value(21));
        }

        @Test
        @DisplayName("全部标记已读透传 userId")
        void markAllAsReadDelegates() throws Exception {
            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/notification/read-all").param("userId", "3"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("全部标记已读成功"));
            verify(notificationService).markAllAsRead(3);
        }

        @Test
        @DisplayName("未读数量接口返回服务提供的 Map")
        void unreadCountReturnsServiceMap() throws Exception {
            // Arrange
            when(notificationService.getUnreadCountResponse(3)).thenReturn(Map.of("count", 5));

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/notification/unread-count").param("userId", "3"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.count").value(5));
        }

        @Test
        @DisplayName("通知列表未传 userId 时以 0 查询")
        void listWithoutUserIdUsesZero() throws Exception {
            // Arrange
            when(notificationService.findByUserId(0, null, null)).thenReturn(List.of());

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/notification/list"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray());
            verify(notificationService).findByUserId(0, null, null);
        }
    }

    @Nested
    @DisplayName("RoleController")
    class RoleTests {

        @Test
        @DisplayName("创建角色解析请求体并返回角色 ID")
        void createRoleParsesBody() throws Exception {
            // Arrange
            Role role = new Role();
            role.setId(20);
            when(roleService.createRole("管理员", "desc", List.of(1))).thenReturn(role);

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/role")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"管理员\",\"description\":\"desc\",\"permissionIds\":[1]}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("角色创建成功"))
                    .andExpect(jsonPath("$.data").value(20));
            verify(roleService).createRole("管理员", "desc", List.of(1));
        }

        @Test
        @DisplayName("更新不存在的角色返回 200、角色不存在消息与 null 数据")
        void updateMissingRoleReturnsNull() throws Exception {
            // Arrange
            when(roleService.updateRole(999, "x", "y", List.of())).thenReturn(null);

            // Act & Assert
            mockMvc.perform(put("/api/admin/oa/role/999")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"x\",\"description\":\"y\",\"permissionIds\":[]}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("角色不存在"))
                    .andExpect(jsonPath("$.data").doesNotExist());
        }

        @Test
        @DisplayName("权限列表返回服务数据")
        void permissionsReturnsList() throws Exception {
            // Arrange
            Permission permission = new Permission();
            permission.setId(1);
            permission.setName("查看");
            when(roleService.getAllPermissions()).thenReturn(List.of(permission));

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/role/permissions"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data[0].name").value("查看"));
        }

        @Test
        @DisplayName("创建权限通过 Mapper 插入后返回主键")
        void createPermissionInsertsAndReturnsId() throws Exception {
            // Arrange
            doAnswer(invocation -> {
                Permission p = invocation.getArgument(0);
                p.setId(30);
                return 1;
            }).when(permissionMapper).insert(any());

            // Act & Assert
            mockMvc.perform(post("/api/admin/oa/role/permission")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"新增\",\"code\":\"oa:add\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("权限创建成功"))
                    .andExpect(jsonPath("$.data").value(30));
            verify(permissionMapper).insert(any());
        }

        @Test
        @DisplayName("删除权限按影响行数返回布尔结果")
        void deletePermissionReturnsBoolean() throws Exception {
            // Arrange
            when(permissionMapper.deleteById(30)).thenReturn(1);

            // Act & Assert
            mockMvc.perform(delete("/api/admin/oa/role/permission/30"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message").value("权限删除成功"))
                    .andExpect(jsonPath("$.data").value(true));
        }
    }

    @Nested
    @DisplayName("LogController")
    class LogTests {

        @Test
        @DisplayName("按操作人查询日志透传 operatorId")
        void listByOperatorDelegates() throws Exception {
            // Arrange
            when(logService.findByOperatorId(5)).thenReturn(List.of());

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/log/list").param("operatorId", "5"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data").isArray());
            verify(logService).findByOperatorId(5);
        }

        @Test
        @DisplayName("日志统计按日期范围查询并汇总各操作类型数量")
        void statsAggregatesTypes() throws Exception {
            // Arrange
            OaOperationLog createLog = OaOperationLog.builder().operationType("CREATE").operatorName("admin").build();
            OaOperationLog deleteLog = OaOperationLog.builder().operationType("DELETE").operatorName("admin").build();
            when(logService.findByMerchantAndTimeRange(eq(0), any(), any()))
                    .thenReturn(List.of(createLog, deleteLog));

            // Act & Assert
            mockMvc.perform(get("/api/admin/oa/log/stats")
                            .param("startDate", "2026-01-01").param("endDate", "2026-12-31"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.totalCount").value(2))
                    .andExpect(jsonPath("$.data.createCount").value(1))
                    .andExpect(jsonPath("$.data.deleteCount").value(1))
                    .andExpect(jsonPath("$.data.updateCount").value(0));
        }

        @Test
        @DisplayName("日志导出返回拼装好的下载链接与准备中消息")
        void exportReturnsDownloadUrl() throws Exception {
            mockMvc.perform(get("/api/admin/oa/log/export")
                            .param("startDate", "2026-01-01").param("endDate", "2026-12-31"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.downloadUrl")
                            .value("/api/admin/oa/log/export?startDate=2026-01-01&endDate=2026-12-31"))
                    .andExpect(jsonPath("$.data.message").value("导出准备中，请稍后下载"));
        }
    }
}
