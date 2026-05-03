package com.petshop.integration.pms;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsAppointment;
import com.petshop.entity.pms.PmsAppointmentQueue;
import com.petshop.entity.pms.PmsAppointmentReminder;
import com.petshop.entity.pms.PmsAppointmentException;
import com.petshop.mapper.pms.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 预约管理集成测试
 * 测试预约创建流程、预约确认/取消、预约分配技师、预约排队、预约提醒、预约冲突检测
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("PMS 预约管理集成测试")
class PmsAppointmentIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

    @Autowired
    private PmsAppointmentQueueMapper appointmentQueueMapper;

    @Autowired
    private PmsAppointmentReminderMapper appointmentReminderMapper;

    @Autowired
    private PmsAppointmentExceptionMapper appointmentExceptionMapper;

    @Autowired
    private PmsServiceItemMapper serviceItemMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    private Integer testMerchantId;
    private Integer testUserId;
    private PmsAppointment testAppointment;
    private PmsServiceItem testServiceItem;
    private PmsTechnician testTechnician;

    @BeforeEach
    void setUp() {
        testMerchantId = 999;
        testUserId = 888;

        testServiceItem = PmsTestDataFactory.createServiceItem(testMerchantId);
        serviceItemMapper.insert(testServiceItem);

        testTechnician = PmsTestDataFactory.createTechnician(testMerchantId);
        technicianMapper.insert(testTechnician);

        testAppointment = PmsTestDataFactory.createAppointment(testMerchantId, testUserId, testServiceItem.getId());
        appointmentMapper.insert(testAppointment);
    }

    @Test
    @DisplayName("查询预约列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:list"})
    void testListAppointments_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/appointments")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("status", "pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("查询预约详情 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:view"})
    void testGetAppointmentById_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/appointments/" + testAppointment.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(testAppointment.getId()));
    }

    @Test
    @DisplayName("创建预约 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:create"})
    void testCreateAppointment_Success() throws Exception {
        AppointmentCreateRequest request = PmsTestDataFactory.createAppointmentRequest(testServiceItem.getId());

        mockMvc.perform(post("/api/merchant/pms/appointments")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建预约 - 验证失败")
    @WithMockUser(authorities = {"merchant:pms:appointment:create"})
    void testCreateAppointment_ValidationFailed() throws Exception {
        AppointmentCreateRequest invalidRequest = new AppointmentCreateRequest();
        invalidRequest.setServiceItemId(null);

        mockMvc.perform(post("/api/merchant/pms/appointments")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("更新预约 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:update"})
    void testUpdateAppointment_Success() throws Exception {
        AppointmentUpdateRequest request = new AppointmentUpdateRequest();
        request.setNotes("更新后的备注");
        request.setUserRequirements("更新后的要求");

        mockMvc.perform(put("/api/merchant/pms/appointments/" + testAppointment.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("确认预约 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:confirm"})
    void testConfirmAppointment_Success() throws Exception {
        mockMvc.perform(put("/api/merchant/pms/appointments/" + testAppointment.getId() + "/confirm")
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsAppointment updated = appointmentMapper.selectById(testAppointment.getId());
        assertEquals("confirmed", updated.getStatus());
    }

    @Test
    @DisplayName("取消预约 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:cancel"})
    void testCancelAppointment_Success() throws Exception {
        mockMvc.perform(put("/api/merchant/pms/appointments/" + testAppointment.getId() + "/cancel")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("reason", "客户主动取消"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsAppointment updated = appointmentMapper.selectById(testAppointment.getId());
        assertEquals("cancelled", updated.getStatus());
    }

    @Test
    @DisplayName("分配技师 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:allocate"})
    void testAllocateTechnician_Success() throws Exception {
        AppointmentAllocateRequest request = PmsTestDataFactory.createAllocateRequest();
        request.setTechnicianId(testTechnician.getId());

        mockMvc.perform(put("/api/merchant/pms/appointments/" + testAppointment.getId() + "/allocate")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsAppointment updated = appointmentMapper.selectById(testAppointment.getId());
        assertEquals(testTechnician.getId(), updated.getTechnicianId());
    }

    @Test
    @DisplayName("检测预约冲突 - 无冲突")
    @WithMockUser(authorities = {"merchant:pms:appointment:view"})
    void testCheckConflict_NoConflict() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/appointments/check-conflict")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("technicianId", String.valueOf(testTechnician.getId()))
                .param("date", LocalDate.now().plusDays(1).toString())
                .param("time", LocalTime.of(15, 0).toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.hasConflict").value(false));
    }

    @Test
    @DisplayName("检测预约冲突 - 有冲突")
    @WithMockUser(authorities = {"merchant:pms:appointment:view"})
    void testCheckConflict_HasConflict() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/appointments/check-conflict")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("technicianId", String.valueOf(testTechnician.getId()))
                .param("date", testAppointment.getAppointmentDate().toString())
                .param("time", testAppointment.getAppointmentTime().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取预约日历数据 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:view"})
    void testGetCalendarData_Success() throws Exception {
        AppointmentCalendarQuery query = new AppointmentCalendarQuery();
        query.setStartDate(LocalDate.now());
        query.setEndDate(LocalDate.now().plusDays(7));
        query.setTechnicianId(testTechnician.getId());

        mockMvc.perform(get("/api/merchant/pms/appointments/calendar")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", query.getStartDate().toString())
                .param("endDate", query.getEndDate().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("获取预约统计数据 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:view"})
    void testGetAppointmentStats_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/appointments/stats")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", LocalDate.now().minusDays(7).toString())
                .param("endDate", LocalDate.now().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("创建预约排队 - 成功")
    @WithMockUser(authorities = {"merchant:pms:queue:manage"})
    void testCreateAppointmentQueue_Success() throws Exception {
        PmsAppointmentQueue queue = new PmsAppointmentQueue();
        queue.setMerchantId(testMerchantId);
        queue.setAppointmentId(testAppointment.getId());
        queue.setQueueNo("Q" + System.currentTimeMillis());
        queue.setQueueNumber(1);
        queue.setStatus("waiting");

        mockMvc.perform(post("/api/merchant/pms/appointment-queue")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "appointmentId", testAppointment.getId(),
                        "queueNo", queue.getQueueNo()
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询预约排队信息 - 成功")
    @WithMockUser(authorities = {"merchant:pms:queue:view"})
    void testGetQueueInfo_Success() throws Exception {
        PmsAppointmentQueue queue = new PmsAppointmentQueue();
        queue.setMerchantId(testMerchantId);
        queue.setAppointmentId(testAppointment.getId());
        queue.setQueueNo("Q" + System.currentTimeMillis());
        queue.setQueueNumber(1);
        queue.setStatus("waiting");
        appointmentQueueMapper.insert(queue);

        mockMvc.perform(get("/api/merchant/pms/appointment-queue/" + queue.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("更新排队状态 - 成功")
    @WithMockUser(authorities = {"merchant:pms:queue:manage"})
    void testUpdateQueueStatus_Success() throws Exception {
        PmsAppointmentQueue queue = new PmsAppointmentQueue();
        queue.setMerchantId(testMerchantId);
        queue.setAppointmentId(testAppointment.getId());
        queue.setQueueNo("Q" + System.currentTimeMillis());
        queue.setQueueNumber(1);
        queue.setStatus("waiting");
        appointmentQueueMapper.insert(queue);

        mockMvc.perform(put("/api/merchant/pms/appointment-queue/" + queue.getId() + "/status")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("status", "calling"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建预约提醒 - 成功")
    @WithMockUser(authorities = {"merchant:pms:reminder:manage"})
    void testCreateAppointmentReminder_Success() throws Exception {
        AppointmentReminderRequest request = new AppointmentReminderRequest();
        request.setAppointmentId(testAppointment.getId());
        request.setReminderTime(LocalDateTime.now().plusHours(1));
        request.setReminderType("sms");
        request.setContent("您的预约将在 1 小时后开始");

        mockMvc.perform(post("/api/merchant/pms/appointment-reminders")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询预约提醒列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:reminder:view"})
    void testListAppointmentReminders_Success() throws Exception {
        PmsAppointmentReminder reminder = new PmsAppointmentReminder();
        reminder.setAppointmentId(testAppointment.getId());
        reminder.setMerchantId(testMerchantId);
        reminder.setReminderTime(LocalDateTime.now().plusHours(1));
        reminder.setReminderType("sms");
        reminder.setContent("测试提醒");
        reminder.setStatus("pending");
        reminder.setSentTime(null);
        appointmentReminderMapper.insert(reminder);

        mockMvc.perform(get("/api/merchant/pms/appointment-reminders")
                .param("appointmentId", String.valueOf(testAppointment.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("发送预约提醒 - 成功")
    @WithMockUser(authorities = {"merchant:pms:reminder:send"})
    void testSendReminder_Success() throws Exception {
        PmsAppointmentReminder reminder = new PmsAppointmentReminder();
        reminder.setAppointmentId(testAppointment.getId());
        reminder.setMerchantId(testMerchantId);
        reminder.setReminderTime(LocalDateTime.now());
        reminder.setReminderType("sms");
        reminder.setContent("测试提醒");
        reminder.setStatus("pending");
        appointmentReminderMapper.insert(reminder);

        mockMvc.perform(post("/api/merchant/pms/appointment-reminders/" + reminder.getId() + "/send")
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建预约异常 - 成功")
    @WithMockUser(authorities = {"merchant:pms:exception:manage"})
    void testCreateAppointmentException_Success() throws Exception {
        AppointmentExceptionRequest request = new AppointmentExceptionRequest();
        request.setAppointmentId(testAppointment.getId());
        request.setExceptionType("delay");
        request.setDescription("技师迟到");
        request.setHandlePlan("安排备用技师");

        mockMvc.perform(post("/api/merchant/pms/appointment-exceptions")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询预约异常列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:exception:view"})
    void testListAppointmentExceptions_Success() throws Exception {
        PmsAppointmentException exception = new PmsAppointmentException();
        exception.setAppointmentId(testAppointment.getId());
        exception.setMerchantId(testMerchantId);
        exception.setExceptionNo("EXC" + System.currentTimeMillis());
        exception.setExceptionType("delay");
        exception.setExceptionLevel("medium");
        exception.setDescription("测试异常");
        exception.setHandleStatus("pending");
        appointmentExceptionMapper.insert(exception);

        mockMvc.perform(get("/api/merchant/pms/appointment-exceptions")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("处理预约异常 - 成功")
    @WithMockUser(authorities = {"merchant:pms:exception:handle"})
    void testHandleAppointmentException_Success() throws Exception {
        PmsAppointmentException exception = new PmsAppointmentException();
        exception.setAppointmentId(testAppointment.getId());
        exception.setMerchantId(testMerchantId);
        exception.setExceptionNo("EXC" + System.currentTimeMillis());
        exception.setExceptionType("delay");
        exception.setExceptionLevel("medium");
        exception.setDescription("测试异常");
        exception.setHandleStatus("pending");
        appointmentExceptionMapper.insert(exception);

        mockMvc.perform(put("/api/merchant/pms/appointment-exceptions/" + exception.getId() + "/handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "handleStatus", "resolved",
                        "handleResult", "已解决"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("批量更新预约状态 - 成功")
    @WithMockUser(authorities = {"merchant:pms:appointment:update"})
    void testBatchUpdateAppointmentStatus_Success() throws Exception {
        List<Integer> ids = List.of(testAppointment.getId());

        mockMvc.perform(put("/api/merchant/pms/appointments/batch/status")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("ids", ids, "status", "confirmed"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询预约 - 无权限")
    void testGetAppointment_NoAuthority() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/appointments/" + testAppointment.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("验证预约数据完整性")
    void testAppointmentDataIntegrity() {
        PmsAppointment saved = appointmentMapper.selectById(testAppointment.getId());
        assertNotNull(saved);
        assertEquals(testAppointment.getAppointmentNo(), saved.getAppointmentNo());
        assertEquals("pending", saved.getStatus());
        assertEquals(testMerchantId, saved.getMerchantId());
    }

    @Test
    @DisplayName("验证预约冲突检测逻辑")
    void testConflictDetectionLogic() {
        PmsAppointment newAppointment = PmsTestDataFactory.createAppointment(testMerchantId, testUserId, testServiceItem.getId());
        newAppointment.setAppointmentNo("APT_CONFLICT_TEST");
        newAppointment.setAppointmentDate(testAppointment.getAppointmentDate());
        newAppointment.setAppointmentTime(testAppointment.getAppointmentTime());
        appointmentMapper.insert(newAppointment);

        List<PmsAppointment> conflicts = appointmentMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsAppointment>()
                .eq(PmsAppointment::getMerchantId, testMerchantId)
                .eq(PmsAppointment::getAppointmentDate, testAppointment.getAppointmentDate())
                .eq(PmsAppointment::getAppointmentTime, testAppointment.getAppointmentTime())
                .ne(PmsAppointment::getId, testAppointment.getId())
        );

        assertEquals(1, conflicts.size());
    }
}
