package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Prescription;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.PrescriptionMapper;
import com.petshop.service.impl.PrescriptionAuditServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("处方审核服务测试")
class PrescriptionAuditServiceTest {

    @Mock
    private PrescriptionMapper prescriptionMapper;

    @Mock
    private FileUploadService fileUploadService;

    @InjectMocks
    private PrescriptionAuditServiceImpl prescriptionAuditService;

    private Prescription testPrescription;

    @BeforeEach
    void setUp() {
        testPrescription = new Prescription();
        testPrescription.setId(1);
        testPrescription.setDoctorId(1);
        testPrescription.setPrescriptionDate(LocalDate.now());
        testPrescription.setStatus("pending");
        testPrescription.setTotalAmount(new BigDecimal("100.00"));
    }

    @Test
    @DisplayName("上传处方图片 - 成功")
    void testUploadPrescriptionImages_Success() throws Exception {
        MultipartFile[] images = {
            new MockMultipartFile("image1.jpg", "image1.jpg", "image/jpeg", new byte[0]),
            new MockMultipartFile("image2.jpg", "image2.jpg", "image/jpeg", new byte[0])
        };

        when(fileUploadService.uploadFile(any(MultipartFile.class), anyString()))
            .thenReturn("http://example.com/image1.jpg")
            .thenReturn("http://example.com/image2.jpg");

        List<String> result = prescriptionAuditService.uploadPrescriptionImages(1, 1, images);

        assertNotNull(result);
        assertEquals(2, result.size());
        verify(fileUploadService, times(2)).uploadFile(any(MultipartFile.class), anyString());
    }

    @Test
    @DisplayName("上传处方图片 - 图片为空")
    void testUploadPrescriptionImages_Empty() {
        BusinessException exception = assertThrows(BusinessException.class, () -> {
            prescriptionAuditService.uploadPrescriptionImages(1, 1, new MultipartFile[0]);
        });

        assertEquals("处方图片不能为空", exception.getMessage());
    }

    @Test
    @DisplayName("提交处方审核 - 成功")
    void testSubmitForAudit_Success() {
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);
        when(prescriptionMapper.updateById(any(Prescription.class))).thenReturn(1);

        boolean result = prescriptionAuditService.submitForAudit(1);

        assertTrue(result);
        assertEquals("pending", testPrescription.getStatus());
        verify(prescriptionMapper, times(1)).updateById(testPrescription);
    }

    @Test
    @DisplayName("提交处方审核 - 处方不存在")
    void testSubmitForAudit_NotFound() {
        when(prescriptionMapper.selectById(1)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            prescriptionAuditService.submitForAudit(1);
        });

        assertEquals("处方不存在", exception.getMessage());
    }

    @Test
    @DisplayName("提交处方审核 - 已审核通过")
    void testSubmitForAudit_AlreadyApproved() {
        testPrescription.setStatus("approved");
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            prescriptionAuditService.submitForAudit(1);
        });

        assertEquals("处方已审核通过，无需重复提交", exception.getMessage());
    }

    @Test
    @DisplayName("审核处方 - 通过")
    void testAuditPrescription_Approve() {
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);
        when(prescriptionMapper.updateById(any(Prescription.class))).thenReturn(1);

        boolean result = prescriptionAuditService.auditPrescription(1, true, "审核通过", 1);

        assertTrue(result);
        assertEquals("approved", testPrescription.getStatus());
        verify(prescriptionMapper, times(1)).updateById(testPrescription);
    }

    @Test
    @DisplayName("审核处方 - 拒绝")
    void testAuditPrescription_Reject() {
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);
        when(prescriptionMapper.updateById(any(Prescription.class))).thenReturn(1);

        boolean result = prescriptionAuditService.auditPrescription(1, false, "图片不清晰", 1);

        assertTrue(result);
        assertEquals("rejected", testPrescription.getStatus());
    }

    @Test
    @DisplayName("审核处方 - 处方不存在")
    void testAuditPrescription_NotFound() {
        when(prescriptionMapper.selectById(1)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            prescriptionAuditService.auditPrescription(1, true, "审核通过", 1);
        });

        assertEquals("处方不存在", exception.getMessage());
    }

    @Test
    @DisplayName("获取处方状态 - 成功")
    void testGetPrescriptionStatus_Success() {
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);

        String result = prescriptionAuditService.getPrescriptionStatus(1);

        assertNotNull(result);
        assertEquals("pending", result);
    }

    @Test
    @DisplayName("获取处方状态 - 处方不存在")
    void testGetPrescriptionStatus_NotFound() {
        when(prescriptionMapper.selectById(1)).thenReturn(null);

        String result = prescriptionAuditService.getPrescriptionStatus(1);

        assertNull(result);
    }

    @Test
    @DisplayName("获取用户处方列表")
    void testGetUserPrescriptions() {
        List<Prescription> prescriptions = Arrays.asList(testPrescription);
        when(prescriptionMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(prescriptions);

        List<Prescription> result = prescriptionAuditService.getUserPrescriptions(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取待审核处方列表")
    void testGetPendingPrescriptions() {
        List<Prescription> prescriptions = Arrays.asList(testPrescription);
        when(prescriptionMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(prescriptions);

        List<Prescription> result = prescriptionAuditService.getPendingPrescriptions();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("验证有效处方 - 有效")
    void testIsValidPrescription_Valid() {
        testPrescription.setStatus("approved");
        testPrescription.setPrescriptionDate(LocalDate.now().minusDays(10));
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);

        boolean result = prescriptionAuditService.isValidPrescription(1);

        assertTrue(result);
    }

    @Test
    @DisplayName("验证有效处方 - 未审核")
    void testIsValidPrescription_NotApproved() {
        testPrescription.setStatus("pending");
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);

        boolean result = prescriptionAuditService.isValidPrescription(1);

        assertFalse(result);
    }

    @Test
    @DisplayName("验证有效处方 - 超过 30 天")
    void testIsValidPrescription_Expired() {
        testPrescription.setStatus("approved");
        testPrescription.setPrescriptionDate(LocalDate.now().minusDays(31));
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);

        boolean result = prescriptionAuditService.isValidPrescription(1);

        assertFalse(result);
    }

    @Test
    @DisplayName("验证有效处方 - 无处方日期")
    void testIsValidPrescription_NoDate() {
        testPrescription.setStatus("approved");
        testPrescription.setPrescriptionDate(null);
        when(prescriptionMapper.selectById(1)).thenReturn(testPrescription);

        boolean result = prescriptionAuditService.isValidPrescription(1);

        assertFalse(result);
    }
}
