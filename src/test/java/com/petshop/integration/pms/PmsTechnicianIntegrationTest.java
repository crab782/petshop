package com.petshop.integration.pms;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.pms.*;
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

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 技师管理集成测试
 * 测试技师 CRUD、技师技能管理、技师排班、技师请假、技师考核、佣金结算
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("PMS 技师管理集成测试")
class PmsTechnicianIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    @Autowired
    private PmsTechnicianSkillMapper technicianSkillMapper;

    @Autowired
    private PmsTechnicianScheduleMapper technicianScheduleMapper;

    @Autowired
    private PmsTechnicianLeaveMapper technicianLeaveMapper;

    @Autowired
    private PmsTechnicianAssessmentMapper technicianAssessmentMapper;

    @Autowired
    private PmsTechnicianCommissionMapper technicianCommissionMapper;

    private Integer testMerchantId;
    private PmsTechnician testTechnician;

    @BeforeEach
    void setUp() {
        testMerchantId = 999;

        testTechnician = PmsTestDataFactory.createTechnician(testMerchantId);
        technicianMapper.insert(testTechnician);
    }

    @Test
    @DisplayName("查询技师列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:list"})
    void testListTechnicians_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/technicians")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("workStatus", "active"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("查询技师详情 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:view"})
    void testGetTechnicianById_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/technicians/" + testTechnician.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(testTechnician.getId()));
    }

    @Test
    @DisplayName("创建技师 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:create"})
    void testCreateTechnician_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/technicians")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "employeeNo", "EMP" + System.currentTimeMillis(),
                        "name", "新技师",
                        "technicianType", "groomer",
                        "level", "junior",
                        "phone", "13800138000",
                        "email", "newtech@test.com",
                        "workStatus", "active"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建技师 - 验证失败")
    @WithMockUser(authorities = {"merchant:pms:technician:create"})
    void testCreateTechnician_ValidationFailed() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/technicians")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "name", ""
                ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("更新技师信息 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:update"})
    void testUpdateTechnician_Success() throws Exception {
        mockMvc.perform(put("/api/merchant/pms/technicians/" + testTechnician.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "name", "更新后的技师名称",
                        "level", "senior",
                        "bio", "更新后的简介"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("更新技师状态 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:update"})
    void testUpdateTechnicianStatus_Success() throws Exception {
        mockMvc.perform(put("/api/merchant/pms/technicians/" + testTechnician.getId() + "/status")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("workStatus", "resigned"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsTechnician updated = technicianMapper.selectById(testTechnician.getId());
        assertEquals("resigned", updated.getWorkStatus());
    }

    @Test
    @DisplayName("删除技师 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:delete"})
    void testDeleteTechnician_Success() throws Exception {
        mockMvc.perform(delete("/api/merchant/pms/technicians/" + testTechnician.getId())
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("添加技师技能 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:skill:create"})
    void testAddTechnicianSkill_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/technicians/" + testTechnician.getId() + "/skills")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "skillName", "宠物美容",
                        "skillLevel", "expert",
                        "certification", "宠物美容师资格证",
                        "experienceYears", 5
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询技师技能列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:skill:list"})
    void testListTechnicianSkills_Success() throws Exception {
        PmsTechnicianSkill skill = PmsTestDataFactory.createTechnicianSkill(testTechnician.getId());
        technicianSkillMapper.insert(skill);

        mockMvc.perform(get("/api/merchant/pms/technicians/" + testTechnician.getId() + "/skills")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("删除技师技能 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:skill:delete"})
    void testDeleteTechnicianSkill_Success() throws Exception {
        PmsTechnicianSkill skill = PmsTestDataFactory.createTechnicianSkill(testTechnician.getId());
        technicianSkillMapper.insert(skill);

        mockMvc.perform(delete("/api/merchant/pms/technicians/" + testTechnician.getId() + "/skills/" + skill.getId())
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建技师排班 - 成功")
    @WithMockUser(authorities = {"merchant:pms:schedule:create"})
    void testCreateTechnicianSchedule_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/technician-schedules")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "technicianId", testTechnician.getId(),
                        "scheduleDate", LocalDate.now().plusDays(1).toString(),
                        "startTime", "09:00",
                        "endTime", "18:00",
                        "status", "active"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询技师排班列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:schedule:list"})
    void testListTechnicianSchedules_Success() throws Exception {
        PmsTechnicianSchedule schedule = PmsTestDataFactory.createTechnicianSchedule(testMerchantId, testTechnician.getId());
        technicianScheduleMapper.insert(schedule);

        mockMvc.perform(get("/api/merchant/pms/technician-schedules")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("technicianId", String.valueOf(testTechnician.getId()))
                .param("startDate", LocalDate.now().toString())
                .param("endDate", LocalDate.now().plusDays(7).toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("更新技师排班 - 成功")
    @WithMockUser(authorities = {"merchant:pms:schedule:update"})
    void testUpdateTechnicianSchedule_Success() throws Exception {
        PmsTechnicianSchedule schedule = PmsTestDataFactory.createTechnicianSchedule(testMerchantId, testTechnician.getId());
        technicianScheduleMapper.insert(schedule);

        mockMvc.perform(put("/api/merchant/pms/technician-schedules/" + schedule.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "startTime", "10:00",
                        "endTime", "19:00",
                        "status", "active"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("删除技师排班 - 成功")
    @WithMockUser(authorities = {"merchant:pms:schedule:delete"})
    void testDeleteTechnicianSchedule_Success() throws Exception {
        PmsTechnicianSchedule schedule = PmsTestDataFactory.createTechnicianSchedule(testMerchantId, testTechnician.getId());
        technicianScheduleMapper.insert(schedule);

        mockMvc.perform(delete("/api/merchant/pms/technician-schedules/" + schedule.getId())
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建技师请假 - 成功")
    @WithMockUser(authorities = {"merchant:pms:leave:create"})
    void testCreateTechnicianLeave_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/technician-leaves")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "technicianId", testTechnician.getId(),
                        "leaveNo", "LEAVE" + System.currentTimeMillis(),
                        "leaveType", "annual",
                        "startDate", LocalDate.now().plusDays(7).toString(),
                        "endDate", LocalDate.now().plusDays(10).toString(),
                        "reason", "年假休息"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询技师请假列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:leave:list"})
    void testListTechnicianLeaves_Success() throws Exception {
        PmsTechnicianLeave leave = PmsTestDataFactory.createTechnicianLeave(testMerchantId, testTechnician.getId());
        technicianLeaveMapper.insert(leave);

        mockMvc.perform(get("/api/merchant/pms/technician-leaves")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("technicianId", String.valueOf(testTechnician.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("审批技师请假 - 通过")
    @WithMockUser(authorities = {"merchant:pms:leave:approve"})
    void testApproveTechnicianLeave_Success() throws Exception {
        PmsTechnicianLeave leave = PmsTestDataFactory.createTechnicianLeave(testMerchantId, testTechnician.getId());
        leave.setStatus("pending");
        technicianLeaveMapper.insert(leave);

        mockMvc.perform(put("/api/merchant/pms/technician-leaves/" + leave.getId() + "/approve")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "approved", true,
                        "approveRemark", "同意请假"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsTechnicianLeave updated = technicianLeaveMapper.selectById(leave.getId());
        assertEquals("approved", updated.getStatus());
    }

    @Test
    @DisplayName("审批技师请假 - 拒绝")
    @WithMockUser(authorities = {"merchant:pms:leave:approve"})
    void testRejectTechnicianLeave_Success() throws Exception {
        PmsTechnicianLeave leave = PmsTestDataFactory.createTechnicianLeave(testMerchantId, testTechnician.getId());
        leave.setStatus("pending");
        technicianLeaveMapper.insert(leave);

        mockMvc.perform(put("/api/merchant/pms/technician-leaves/" + leave.getId() + "/approve")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "approved", false,
                        "approveRemark", "工作繁忙，暂不批准"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsTechnicianLeave updated = technicianLeaveMapper.selectById(leave.getId());
        assertEquals("rejected", updated.getStatus());
    }

    @Test
    @DisplayName("创建技师考核 - 成功")
    @WithMockUser(authorities = {"merchant:pms:assessment:create"})
    void testCreateTechnicianAssessment_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/technician-assessments")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "technicianId", testTechnician.getId(),
                        "assessmentNo", "ASS" + System.currentTimeMillis(),
                        "assessmentPeriod", "2024-01",
                        "serviceCount", 50,
                        "revenueContribution", 10000.00,
                        "customerRating", 4.8,
                        "totalScore", 92.5,
                        "grade", "A"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询技师考核列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:assessment:list"})
    void testListTechnicianAssessments_Success() throws Exception {
        PmsTechnicianAssessment assessment = PmsTestDataFactory.createTechnicianAssessment(testMerchantId, testTechnician.getId());
        technicianAssessmentMapper.insert(assessment);

        mockMvc.perform(get("/api/merchant/pms/technician-assessments")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("technicianId", String.valueOf(testTechnician.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("查询技师考核详情 - 成功")
    @WithMockUser(authorities = {"merchant:pms:assessment:view"})
    void testGetTechnicianAssessment_Success() throws Exception {
        PmsTechnicianAssessment assessment = PmsTestDataFactory.createTechnicianAssessment(testMerchantId, testTechnician.getId());
        technicianAssessmentMapper.insert(assessment);

        mockMvc.perform(get("/api/merchant/pms/technician-assessments/" + assessment.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(assessment.getId()));
    }

    @Test
    @DisplayName("创建技师佣金 - 成功")
    @WithMockUser(authorities = {"merchant:pms:commission:create"})
    void testCreateTechnicianCommission_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/technician-commissions")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "technicianId", testTechnician.getId(),
                        "commissionNo", "COMM" + System.currentTimeMillis(),
                        "commissionPeriod", "2024-01",
                        "baseSalary", 5000.00,
                        "serviceCount", 50,
                        "totalRevenue", 10000.00,
                        "commissionRate", 0.1,
                        "commissionAmount", 1000.00
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询技师佣金列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:commission:list"})
    void testListTechnicianCommissions_Success() throws Exception {
        PmsTechnicianCommission commission = PmsTestDataFactory.createTechnicianCommission(testMerchantId, testTechnician.getId());
        technicianCommissionMapper.insert(commission);

        mockMvc.perform(get("/api/merchant/pms/technician-commissions")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("technicianId", String.valueOf(testTechnician.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("结算技师佣金 - 成功")
    @WithMockUser(authorities = {"merchant:pms:commission:pay"})
    void testPayTechnicianCommission_Success() throws Exception {
        PmsTechnicianCommission commission = PmsTestDataFactory.createTechnicianCommission(testMerchantId, testTechnician.getId());
        commission.setStatus("pending");
        technicianCommissionMapper.insert(commission);

        mockMvc.perform(put("/api/merchant/pms/technician-commissions/" + commission.getId() + "/pay")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "paidDate", LocalDate.now().toString()
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsTechnicianCommission updated = technicianCommissionMapper.selectById(commission.getId());
        assertEquals("paid", updated.getStatus());
    }

    @Test
    @DisplayName("获取技师统计数据 - 成功")
    @WithMockUser(authorities = {"merchant:pms:technician:stats"})
    void testGetTechnicianStats_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/technicians/stats")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取技师排班日历 - 成功")
    @WithMockUser(authorities = {"merchant:pms:schedule:view"})
    void testGetTechnicianScheduleCalendar_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/technicians/" + testTechnician.getId() + "/schedule/calendar")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("month", "2024-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("查询技师 - 无权限")
    void testGetTechnician_NoAuthority() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/technicians/" + testTechnician.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("验证技师数据完整性")
    void testTechnicianDataIntegrity() {
        PmsTechnician saved = technicianMapper.selectById(testTechnician.getId());
        assertNotNull(saved);
        assertEquals(testTechnician.getEmployeeNo(), saved.getEmployeeNo());
        assertEquals("active", saved.getWorkStatus());
        assertEquals(testMerchantId, saved.getMerchantId());
    }

    @Test
    @DisplayName("验证技师技能数据完整性")
    void testTechnicianSkillDataIntegrity() {
        PmsTechnicianSkill skill = PmsTestDataFactory.createTechnicianSkill(testTechnician.getId());
        technicianSkillMapper.insert(skill);

        PmsTechnicianSkill saved = technicianSkillMapper.selectById(skill.getId());
        assertNotNull(saved);
        assertEquals("expert", saved.getSkillLevel());
        assertEquals(testTechnician.getId(), saved.getTechnicianId());
    }

    @Test
    @DisplayName("验证技师考核数据完整性")
    void testTechnicianAssessmentDataIntegrity() {
        PmsTechnicianAssessment assessment = PmsTestDataFactory.createTechnicianAssessment(testMerchantId, testTechnician.getId());
        technicianAssessmentMapper.insert(assessment);

        PmsTechnicianAssessment saved = technicianAssessmentMapper.selectById(assessment.getId());
        assertNotNull(saved);
        assertEquals("A", saved.getGrade());
        assertTrue(saved.getTotalScore() >= 90);
    }

    @Test
    @DisplayName("验证技师佣金数据完整性")
    void testTechnicianCommissionDataIntegrity() {
        PmsTechnicianCommission commission = PmsTestDataFactory.createTechnicianCommission(testMerchantId, testTechnician.getId());
        technicianCommissionMapper.insert(commission);

        PmsTechnicianCommission saved = technicianCommissionMapper.selectById(commission.getId());
        assertNotNull(saved);
        assertEquals("pending", saved.getStatus());
        assertEquals(new BigDecimal("0.1"), saved.getCommissionRate());
    }
}
