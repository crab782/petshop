package com.petshop.integration.pms;

import com.petshop.entity.pms.*;
import com.petshop.dto.pms.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * PMS 集成测试数据工厂类
 * 用于创建测试所需的实体对象和 DTO 对象
 */
public class PmsTestDataFactory {

    private static final Random RANDOM = new Random(42);

    // ==================== 服务项目相关 ====================

    public static PmsServiceItem createServiceItem(Integer merchantId) {
        PmsServiceItem serviceItem = new PmsServiceItem();
        serviceItem.setMerchantId(merchantId);
        serviceItem.setCategoryId(1);
        serviceItem.setName("宠物美容服务" + RANDOM.nextInt(1000));
        serviceItem.setCode("SVC" + System.currentTimeMillis());
        serviceItem.setDescription("专业宠物美容服务，包括洗澡、修剪、造型等");
        serviceItem.setType("grooming");
        serviceItem.setDuration(60);
        serviceItem.setPrice(new BigDecimal("199.00"));
        serviceItem.setCostPrice(new BigDecimal("100.00"));
        serviceItem.setUnit("次");
        serviceItem.setStatus(1);
        serviceItem.setSortOrder(0);
        serviceItem.setIsPopular(0);
        serviceItem.setCreatedAt(LocalDateTime.now());
        serviceItem.setUpdatedAt(LocalDateTime.now());
        return serviceItem;
    }

    public static ServiceItemCreateRequest createServiceItemRequest() {
        ServiceItemCreateRequest request = new ServiceItemCreateRequest();
        request.setName("宠物 SPA 服务");
        request.setCode("SPA" + System.currentTimeMillis());
        request.setDescription("高端宠物 SPA 护理服务");
        request.setCategoryId(1);
        request.setType("spa");
        request.setDuration(90);
        request.setPrice(new BigDecimal("299.00"));
        request.setCostPrice(new BigDecimal("150.00"));
        request.setUnit("次");
        return request;
    }

    public static ServiceItemUpdateRequest createServiceItemUpdateRequest() {
        ServiceItemUpdateRequest request = new ServiceItemUpdateRequest();
        request.setName("宠物 SPA 服务 - 更新");
        request.setDescription("更新后的高端宠物 SPA 护理服务");
        request.setPrice(new BigDecimal("399.00"));
        request.setDuration(120);
        request.setStatus(1);
        return request;
    }

    // ==================== 预约相关 ====================

    public static PmsAppointment createAppointment(Integer merchantId, Integer userId, Integer serviceItemId) {
        PmsAppointment appointment = new PmsAppointment();
        appointment.setMerchantId(merchantId);
        appointment.setUserId(userId);
        appointment.setPetId(1);
        appointment.setServiceItemId(serviceItemId);
        appointment.setTechnicianId(null);
        appointment.setAppointmentNo("APT" + System.currentTimeMillis());
        appointment.setAppointmentDate(LocalDate.now().plusDays(1));
        appointment.setAppointmentTime(LocalTime.of(10, 0));
        appointment.setDuration(60);
        appointment.setStatus("pending");
        appointment.setSource("app");
        appointment.setChannel("mobile");
        appointment.setTotalAmount(new BigDecimal("199.00"));
        appointment.setDepositAmount(new BigDecimal("50.00"));
        appointment.setPaidAmount(BigDecimal.ZERO);
        appointment.setNotes("第一次来做美容");
        appointment.setUserRequirements("希望温柔一点");
        appointment.setReminderSent(false);
        appointment.setCreatedAt(LocalDateTime.now());
        appointment.setUpdatedAt(LocalDateTime.now());
        return appointment;
    }

    public static AppointmentCreateRequest createAppointmentRequest(Integer serviceItemId) {
        AppointmentCreateRequest request = new AppointmentCreateRequest();
        request.setServiceItemId(serviceItemId);
        request.setPetId(1);
        request.setAppointmentDate(LocalDate.now().plusDays(1));
        request.setAppointmentTime(LocalTime.of(14, 30));
        request.setNotes("预约测试");
        request.setUserRequirements("无特殊要求");
        return request;
    }

    public static AppointmentAllocateRequest createAllocateRequest() {
        AppointmentAllocateRequest request = new AppointmentAllocateRequest();
        request.setTechnicianId(1);
        request.setNotes("分配给资深技师");
        return request;
    }

    // ==================== 服务过程相关 ====================

    public static PmsServiceProcess createServiceProcess(Integer merchantId) {
        PmsServiceProcess process = new PmsServiceProcess();
        process.setMerchantId(merchantId);
        process.setProcessName("标准美容流程");
        process.setProcessCode("PROC" + System.currentTimeMillis());
        process.setDescription("标准宠物美容服务流程");
        process.setSteps("[{\"step\":1,\"name\":\"接待\",\"duration\":5},{\"step\":2,\"name\":\"洗澡\",\"duration\":20}]");
        process.setStatus(1);
        process.setCreatedAt(LocalDateTime.now());
        process.setUpdatedAt(LocalDateTime.now());
        return process;
    }

    public static ServiceProcessCreateRequest createServiceProcessRequest() {
        ServiceProcessCreateRequest request = new ServiceProcessCreateRequest();
        request.setProcessName("高端 SPA 流程");
        request.setProcessCode("SPA_PROC" + System.currentTimeMillis());
        request.setDescription("高端宠物 SPA 服务流程");
        request.setSteps("[{\"step\":1,\"name\":\"咨询\",\"duration\":10},{\"step\":2,\"name\":\"SPA\",\"duration\":60}]");
        return request;
    }

    public static PmsServiceRecord createServiceRecord(Integer merchantId, Integer appointmentId) {
        PmsServiceRecord record = new PmsServiceRecord();
        record.setMerchantId(merchantId);
        record.setAppointmentId(appointmentId);
        record.setServiceItemId(1);
        record.setTechnicianId(1);
        record.setRecordNo("REC" + System.currentTimeMillis());
        record.setStatus("completed");
        record.setStartTime(LocalDateTime.now());
        record.setEndTime(LocalDateTime.now().plusHours(1));
        record.setDuration(60);
        record.setServiceContent("完成洗澡、修剪、造型");
        record.setTechnicianNotes("宠物很配合");
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());
        return record;
    }

    public static PmsServiceFeedback createServiceFeedback(Integer merchantId, Integer serviceRecordId) {
        PmsServiceFeedback feedback = new PmsServiceFeedback();
        feedback.setMerchantId(merchantId);
        feedback.setServiceRecordId(serviceRecordId);
        feedback.setUserId(1);
        feedback.setRating(5);
        feedback.setFeedbackContent("服务很好，宠物很满意");
        feedback.setImages("[\"image1.jpg\",\"image2.jpg\"]");
        feedback.setReplyContent("感谢您的好评");
        feedback.setReplyTime(LocalDateTime.now());
        feedback.setStatus(1);
        feedback.setCreatedAt(LocalDateTime.now());
        feedback.setUpdatedAt(LocalDateTime.now());
        return feedback;
    }

    public static PmsServiceQualityCheck createQualityCheck(Integer merchantId, Integer serviceRecordId) {
        PmsServiceQualityCheck check = new PmsServiceQualityCheck();
        check.setMerchantId(merchantId);
        check.setServiceRecordId(serviceRecordId);
        check.setCheckNo("QC" + System.currentTimeMillis());
        check.setCheckerId(1);
        check.setCheckResult("passed");
        check.setCheckScore(95);
        check.setCheckItems("[{\"item\":\"服务态度\",\"score\":95},{\"item\":\"专业技能\",\"score\":98}]");
        check.setIssues("无");
        check.setImprovementSuggestions("继续保持");
        check.setCheckTime(LocalDateTime.now());
        check.setCreatedAt(LocalDateTime.now());
        check.setUpdatedAt(LocalDateTime.now());
        return check;
    }

    public static PmsServiceException createServiceException(Integer merchantId, Integer appointmentId) {
        PmsServiceException exception = new PmsServiceException();
        exception.setMerchantId(merchantId);
        exception.setAppointmentId(appointmentId);
        exception.setExceptionNo("EXC" + System.currentTimeMillis());
        exception.setExceptionType("delay");
        exception.setExceptionLevel("medium");
        exception.setDescription("技师迟到导致服务延迟");
        exception.setHandleStatus("pending");
        exception.setHandlePlan("安排备用技师");
        exception.setReportTime(LocalDateTime.now());
        exception.setCreatedAt(LocalDateTime.now());
        exception.setUpdatedAt(LocalDateTime.now());
        return exception;
    }

    public static PmsServiceImprovement createServiceImprovement(Integer merchantId) {
        PmsServiceImprovement improvement = new PmsServiceImprovement();
        improvement.setMerchantId(merchantId);
        improvement.setImprovementNo("IMP" + System.currentTimeMillis());
        improvement.setImprovementType("process");
        improvement.setTitle("优化接待流程");
        improvement.setDescription("简化接待流程，减少客户等待时间");
        improvement.setPriority("medium");
        improvement.setStatus("pending");
        improvement.setExpectedEffect("提升客户满意度");
        improvement.setProposerId(1);
        improvement.setCreatedAt(LocalDateTime.now());
        improvement.setUpdatedAt(LocalDateTime.now());
        return improvement;
    }

    // ==================== 技师相关 ====================

    public static PmsTechnician createTechnician(Integer merchantId) {
        PmsTechnician technician = new PmsTechnician();
        technician.setMerchantId(merchantId);
        technician.setUserId(null);
        technician.setEmployeeNo("EMP" + System.currentTimeMillis());
        technician.setName("技师" + RANDOM.nextInt(1000));
        technician.setTechnicianType("groomer");
        technician.setLevel("senior");
        technician.setPhone("138" + RANDOM.nextInt(100000000));
        technician.setEmail("tech" + RANDOM.nextInt(1000) + "@test.com");
        technician.setAvatar("avatar.jpg");
        technician.setBio("资深宠物美容师，5 年经验");
        technician.setSpecialization(List.of("grooming", "spa"));
        technician.setCertificates(List.of("宠物美容师资格证", "宠物护理师资格证"));
        technician.setWorkStatus("active");
        technician.setHireDate(LocalDate.now().minusYears(2));
        technician.setCommissionRate(new BigDecimal("0.1"));
        technician.setBaseSalary(new BigDecimal("5000.00"));
        technician.setTotalServices(0);
        technician.setTotalRevenue(BigDecimal.ZERO);
        technician.setAvgRating(0.0);
        technician.setCreatedAt(LocalDateTime.now());
        technician.setUpdatedAt(LocalDateTime.now());
        return technician;
    }

    public static PmsTechnicianSchedule createTechnicianSchedule(Integer merchantId, Integer technicianId) {
        PmsTechnicianSchedule schedule = new PmsTechnicianSchedule();
        schedule.setMerchantId(merchantId);
        schedule.setTechnicianId(technicianId);
        schedule.setScheduleDate(LocalDate.now().plusDays(1));
        schedule.setStartTime(LocalTime.of(9, 0));
        schedule.setEndTime(LocalTime.of(18, 0));
        schedule.setBreakTime("[{\"start\":\"12:00\",\"end\":\"13:00\"}]");
        schedule.setStatus("active");
        schedule.setRemark("正常排班");
        schedule.setCreatedAt(LocalDateTime.now());
        schedule.setUpdatedAt(LocalDateTime.now());
        return schedule;
    }

    public static PmsTechnicianLeave createTechnicianLeave(Integer merchantId, Integer technicianId) {
        PmsTechnicianLeave leave = new PmsTechnicianLeave();
        leave.setMerchantId(merchantId);
        leave.setTechnicianId(technicianId);
        leave.setLeaveNo("LEAVE" + System.currentTimeMillis());
        leave.setLeaveType("annual");
        leave.setStartDate(LocalDate.now().plusDays(7));
        leave.setEndDate(LocalDate.now().plusDays(10));
        leave.setReason("年假休息");
        leave.setStatus("pending");
        leave.setApproverId(null);
        leave.setApproveTime(null);
        leave.setApproveRemark(null);
        leave.setCreatedAt(LocalDateTime.now());
        leave.setUpdatedAt(LocalDateTime.now());
        return leave;
    }

    public static PmsTechnicianAssessment createTechnicianAssessment(Integer merchantId, Integer technicianId) {
        PmsTechnicianAssessment assessment = new PmsTechnicianAssessment();
        assessment.setMerchantId(merchantId);
        assessment.setTechnicianId(technicianId);
        assessment.setAssessmentNo("ASS" + System.currentTimeMillis());
        assessment.setAssessmentPeriod("2024-01");
        assessment.setAssessmentDate(LocalDate.now());
        assessment.setServiceCount(50);
        assessment.setRevenueContribution(new BigDecimal("10000.00"));
        assessment.setCustomerRating(4.8);
        assessment.setPeerRating(4.5);
        assessment.setManagerRating(4.7);
        assessment.setTotalScore(92.5);
        assessment.setGrade("A");
        assessment.setComment("表现优秀");
        assessment.setImprovementSuggestions("继续保持");
        assessment.setBonusAmount(new BigDecimal("1000.00"));
        assessment.setStatus("completed");
        assessment.setCreatedAt(LocalDateTime.now());
        assessment.setUpdatedAt(LocalDateTime.now());
        return assessment;
    }

    public static PmsTechnicianCommission createTechnicianCommission(Integer merchantId, Integer technicianId) {
        PmsTechnicianCommission commission = new PmsTechnicianCommission();
        commission.setMerchantId(merchantId);
        commission.setTechnicianId(technicianId);
        commission.setCommissionNo("COMM" + System.currentTimeMillis());
        commission.setCommissionPeriod("2024-01");
        commission.setBaseSalary(new BigDecimal("5000.00"));
        commission.setServiceCount(50);
        commission.setTotalRevenue(new BigDecimal("10000.00"));
        commission.setCommissionRate(new BigDecimal("0.1"));
        commission.setCommissionAmount(new BigDecimal("1000.00"));
        commission.setBonusAmount(new BigDecimal("500.00"));
        commission.setDeductionAmount(BigDecimal.ZERO);
        commission.setFinalAmount(new BigDecimal("6500.00"));
        commission.setStatus("pending");
        commission.setPaidDate(null);
        commission.setRemark("正常结算");
        commission.setCreatedAt(LocalDateTime.now());
        commission.setUpdatedAt(LocalDateTime.now());
        return commission;
    }

    public static PmsTechnicianSkill createTechnicianSkill(Integer technicianId) {
        PmsTechnicianSkill skill = new PmsTechnicianSkill();
        skill.setTechnicianId(technicianId);
        skill.setSkillName("宠物美容");
        skill.setSkillLevel("expert");
        skill.setCertification("宠物美容师资格证");
        skill.setExperienceYears(5);
        skill.setCreatedAt(LocalDateTime.now());
        skill.setUpdatedAt(LocalDateTime.now());
        return skill;
    }

    // ==================== 服务标准相关 ====================

    public static PmsServiceStandard createServiceStandard(Integer merchantId, Integer serviceItemId) {
        PmsServiceStandard standard = new PmsServiceStandard();
        standard.setMerchantId(merchantId);
        standard.setServiceItemId(serviceItemId);
        standard.setStandardName("标准美容服务规范");
        standard.setStandardCode("STD" + System.currentTimeMillis());
        standard.setDescription("标准宠物美容服务操作规范");
        standard.setRequirements("[\"环境整洁\",\"工具消毒\",\"温柔对待\"]");
        standard.setQualityCriteria("[\"毛发修剪整齐\",\"无划伤\",\"客户满意\"]");
        standard.setVersion("1.0");
        standard.setStatus(1);
        standard.setEffectiveDate(LocalDate.now());
        standard.setCreatedAt(LocalDateTime.now());
        standard.setUpdatedAt(LocalDateTime.now());
        return standard;
    }

    // ==================== 服务套餐相关 ====================

    public static PmsServicePackage createServicePackage(Integer merchantId) {
        PmsServicePackage pkg = new PmsServicePackage();
        pkg.setMerchantId(merchantId);
        pkg.setPackageName("宠物护理套餐");
        pkg.setPackageCode("PKG" + System.currentTimeMillis());
        pkg.setDescription("包含洗澡、美容、SPA 的综合套餐");
        pkg.setTotalPrice(new BigDecimal("599.00"));
        pkg.setDiscountPrice(new BigDecimal("499.00"));
        pkg.setValidDays(30);
        pkg.setStatus(1);
        pkg.setSalesCount(0);
        pkg.setCreatedAt(LocalDateTime.now());
        pkg.setUpdatedAt(LocalDateTime.now());
        return pkg;
    }

    public static PmsServicePackageItem createServicePackageItem(Integer packageId, Integer serviceItemId) {
        PmsServicePackageItem item = new PmsServicePackageItem();
        item.setPackageId(packageId);
        item.setServiceItemId(serviceItemId);
        item.setQuantity(1);
        item.setUnitPrice(new BigDecimal("199.00"));
        item.setCreatedAt(LocalDateTime.now());
        item.setUpdatedAt(LocalDateTime.now());
        return item;
    }

    // ==================== 辅助方法 ====================

    public static List<PmsServiceItem> createServiceItems(Integer merchantId, int count) {
        List<PmsServiceItem> items = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            items.add(createServiceItem(merchantId));
        }
        return items;
    }

    public static List<PmsAppointment> createAppointments(Integer merchantId, Integer userId, Integer serviceItemId, int count) {
        List<PmsAppointment> appointments = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            PmsAppointment appointment = createAppointment(merchantId, userId, serviceItemId);
            appointment.setAppointmentNo("APT" + System.currentTimeMillis() + "_" + i);
            appointments.add(appointment);
        }
        return appointments;
    }

    public static List<PmsTechnician> createTechnicians(Integer merchantId, int count) {
        List<PmsTechnician> technicians = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            technicians.add(createTechnician(merchantId));
        }
        return technicians;
    }
}
