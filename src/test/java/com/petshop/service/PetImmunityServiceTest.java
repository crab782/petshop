package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.PetImmunity;
import com.petshop.mapper.PetImmunityMapper;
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
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 宠物免疫服务单元测试类
 * 测试 PetImmunityService 的所有功能方法
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("PetImmunityService 单元测试")
class PetImmunityServiceTest {

    @Mock
    private PetImmunityMapper petImmunityMapper;

    @InjectMocks
    private PetImmunityService petImmunityService;

    private PetImmunity testImmunity;
    private LocalDateTime now;

    @BeforeEach
    void setUp() {
        now = LocalDateTime.now();
        
        // 创建测试数据
        testImmunity = new PetImmunity();
        testImmunity.setId(1);
        testImmunity.setPetId(1);
        testImmunity.setVaccineName("狂犬疫苗");
        testImmunity.setVaccineBatch("BATCH123");
        testImmunity.setImmunityDate(now);
        testImmunity.setValidityPeriod(12); // 12 个月有效期
        testImmunity.setNextImmunityDate(now.plusMonths(12));
        testImmunity.setVeterinaryId(1);
        testImmunity.setImmunityCertificate("http://example.com/cert.pdf");
        testImmunity.setIsValid(true);
        testImmunity.setCreatedAt(now);
    }

    @Nested
    @DisplayName("添加免疫记录功能测试")
    class AddImmunityRecordTests {

        @Test
        @DisplayName("正常添加免疫记录")
        void testAddImmunityRecord_Success() {
            PetImmunity newImmunity = new PetImmunity();
            newImmunity.setPetId(1);
            newImmunity.setVaccineName("犬瘟热疫苗");
            newImmunity.setImmunityDate(now);
            newImmunity.setValidityPeriod(6);

            when(petImmunityMapper.insert(any(PetImmunity.class))).thenReturn(1);

            PetImmunity result = petImmunityService.addImmunityRecord(newImmunity);

            assertNotNull(result);
            assertEquals("犬瘟热疫苗", result.getVaccineName());
            assertNotNull(result.getNextImmunityDate());
            assertTrue(result.getIsValid());
            verify(petImmunityMapper, times(1)).insert(any(PetImmunity.class));
        }

        @Test
        @DisplayName("添加免疫记录时自动计算下次接种日期")
        void testAddImmunityRecord_CalculatesNextDate() {
            PetImmunity newImmunity = new PetImmunity();
            newImmunity.setPetId(1);
            newImmunity.setVaccineName("测试疫苗");
            newImmunity.setImmunityDate(now);
            newImmunity.setValidityPeriod(12);

            ArgumentCaptor<PetImmunity> captor = ArgumentCaptor.forClass(PetImmunity.class);
            when(petImmunityMapper.insert(captor.capture())).thenReturn(1);

            petImmunityService.addImmunityRecord(newImmunity);

            PetImmunity captured = captor.getValue();
            assertNotNull(captured.getNextImmunityDate());
            assertEquals(now.plusMonths(12), captured.getNextImmunityDate());
        }

        @Test
        @DisplayName("添加免疫记录时默认设置为有效")
        void testAddImmunityRecord_DefaultValid() {
            PetImmunity newImmunity = new PetImmunity();
            newImmunity.setPetId(1);
            newImmunity.setVaccineName("测试疫苗");

            ArgumentCaptor<PetImmunity> captor = ArgumentCaptor.forClass(PetImmunity.class);
            when(petImmunityMapper.insert(captor.capture())).thenReturn(1);

            petImmunityService.addImmunityRecord(newImmunity);

            PetImmunity captured = captor.getValue();
            assertTrue(captured.getIsValid());
        }

        @Test
        @DisplayName("添加免疫记录 - 保持原有的有效性设置")
        void testAddImmunityRecord_KeepExistingValidity() {
            PetImmunity newImmunity = new PetImmunity();
            newImmunity.setPetId(1);
            newImmunity.setVaccineName("测试疫苗");
            newImmunity.setIsValid(false);

            when(petImmunityMapper.insert(any(PetImmunity.class))).thenReturn(1);

            PetImmunity result = petImmunityService.addImmunityRecord(newImmunity);

            assertFalse(result.getIsValid());
        }
    }

    @Nested
    @DisplayName("查询宠物免疫记录功能测试")
    class GetImmunityByPetIdTests {

        @Test
        @DisplayName("查询宠物免疫记录 - 有记录")
        void testGetImmunityByPetId_Exists() {
            List<PetImmunity> immunities = Arrays.asList(testImmunity);
            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(immunities);

            List<PetImmunity> result = petImmunityService.getImmunityByPetId(1);

            assertNotNull(result);
            assertEquals(1, result.size());
            assertEquals(1, result.get(0).getPetId());
            verify(petImmunityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("查询宠物免疫记录 - 无记录")
        void testGetImmunityByPetId_Empty() {
            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(Arrays.asList());

            List<PetImmunity> result = petImmunityService.getImmunityByPetId(999);

            assertNotNull(result);
            assertTrue(result.isEmpty());
            verify(petImmunityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("查询到期免疫记录功能测试")
    class GetNextImmunityDueTests {

        @Test
        @DisplayName("查询到期免疫记录 - 有即将到期的记录")
        void testGetNextImmunityDue_HasDueRecords() {
            // 创建一个 15 天后到期的免疫记录
            PetImmunity dueSoon = new PetImmunity();
            dueSoon.setId(2);
            dueSoon.setPetId(1);
            dueSoon.setVaccineName("即将到期疫苗");
            dueSoon.setNextImmunityDate(now.plusDays(15));
            dueSoon.setIsValid(true);

            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class)))
                    .thenReturn(Arrays.asList(dueSoon));

            List<PetImmunity> result = petImmunityService.getNextImmunityDue(1);

            assertNotNull(result);
            assertEquals(1, result.size());
            verify(petImmunityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("查询到期免疫记录 - 无即将到期的记录")
        void testGetNextImmunityDue_NoDueRecords() {
            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class)))
                    .thenReturn(Arrays.asList());

            List<PetImmunity> result = petImmunityService.getNextImmunityDue(1);

            assertNotNull(result);
            assertTrue(result.isEmpty());
            verify(petImmunityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("更新免疫记录功能测试")
    class UpdateImmunityRecordTests {

        @Test
        @DisplayName("正常更新免疫记录")
        void testUpdateImmunityRecord_Success() {
            testImmunity.setVaccineName("更新后的疫苗名称");
            when(petImmunityMapper.updateById(any(PetImmunity.class))).thenReturn(1);

            PetImmunity result = petImmunityService.updateImmunityRecord(testImmunity);

            assertNotNull(result);
            assertEquals("更新后的疫苗名称", result.getVaccineName());
            verify(petImmunityMapper, times(1)).updateById(any(PetImmunity.class));
        }

        @Test
        @DisplayName("更新免疫记录时重新计算下次接种日期")
        void testUpdateImmunityRecord_RecalculatesNextDate() {
            LocalDateTime newImmunityDate = now.plusMonths(1);
            testImmunity.setImmunityDate(newImmunityDate);
            testImmunity.setValidityPeriod(6);

            ArgumentCaptor<PetImmunity> captor = ArgumentCaptor.forClass(PetImmunity.class);
            when(petImmunityMapper.updateById(captor.capture())).thenReturn(1);

            petImmunityService.updateImmunityRecord(testImmunity);

            PetImmunity captured = captor.getValue();
            assertNotNull(captured.getNextImmunityDate());
            assertEquals(newImmunityDate.plusMonths(6), captured.getNextImmunityDate());
        }
    }

    @Nested
    @DisplayName("标记免疫记录为无效功能测试")
    class MarkInvalidTests {

        @Test
        @DisplayName("正常标记免疫记录为无效")
        void testMarkInvalid_Success() {
            when(petImmunityMapper.selectById(1)).thenReturn(testImmunity);
            when(petImmunityMapper.updateById(any(PetImmunity.class))).thenReturn(1);

            boolean result = petImmunityService.markInvalid(1);

            assertTrue(result);
            assertFalse(testImmunity.getIsValid());
            verify(petImmunityMapper, times(1)).updateById(any(PetImmunity.class));
        }

        @Test
        @DisplayName("标记免疫记录为无效 - 记录不存在")
        void testMarkInvalid_NotExists() {
            when(petImmunityMapper.selectById(999)).thenReturn(null);

            boolean result = petImmunityService.markInvalid(999);

            assertFalse(result);
            verify(petImmunityMapper, never()).updateById(any(PetImmunity.class));
        }
    }

    @Nested
    @DisplayName("删除免疫记录功能测试")
    class DeleteImmunityTests {

        @Test
        @DisplayName("正常删除免疫记录")
        void testDelete_Success() {
            when(petImmunityMapper.deleteById(1)).thenReturn(1);

            petImmunityService.delete(1);

            verify(petImmunityMapper, times(1)).deleteById(1);
        }

        @Test
        @DisplayName("删除不存在的免疫记录")
        void testDelete_NotExists() {
            when(petImmunityMapper.deleteById(999)).thenReturn(0);

            petImmunityService.delete(999);

            verify(petImmunityMapper, times(1)).deleteById(999);
        }
    }

    @Nested
    @DisplayName("获取免疫统计功能测试")
    class GetImmunityStatsTests {

        @Test
        @DisplayName("获取免疫统计信息")
        void testGetImmunityStats() {
            List<PetImmunity> allImmunity = Arrays.asList(testImmunity);
            List<PetImmunity> dueSoon = Arrays.asList();
            List<PetImmunity> expired = Arrays.asList();

            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class)))
                    .thenReturn(allImmunity)
                    .thenReturn(dueSoon)
                    .thenReturn(expired);

            Map<String, Object> stats = petImmunityService.getImmunityStats(1);

            assertNotNull(stats);
            assertEquals(1, stats.get("totalRecords"));
            assertEquals(1L, stats.get("validRecords"));
            assertEquals(0, stats.get("dueSoonCount"));
            assertEquals(0, stats.get("expiredCount"));
        }

        @Test
        @DisplayName("获取免疫统计信息 - 无记录")
        void testGetImmunityStats_NoRecords() {
            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class)))
                    .thenReturn(Arrays.asList())
                    .thenReturn(Arrays.asList())
                    .thenReturn(Arrays.asList());

            Map<String, Object> stats = petImmunityService.getImmunityStats(999);

            assertNotNull(stats);
            assertEquals(0, stats.get("totalRecords"));
            assertEquals(0L, stats.get("validRecords"));
            assertEquals(0, stats.get("dueSoonCount"));
            assertEquals(0, stats.get("expiredCount"));
        }
    }

    @Nested
    @DisplayName("查询过期免疫记录功能测试")
    class GetExpiredImmunityTests {

        @Test
        @DisplayName("查询过期免疫记录 - 有过期记录")
        void testGetExpiredImmunity_HasExpired() {
            PetImmunity expired = new PetImmunity();
            expired.setId(2);
            expired.setPetId(1);
            expired.setNextImmunityDate(now.minusDays(10));
            expired.setIsValid(true);

            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class)))
                    .thenReturn(Arrays.asList(expired));

            List<PetImmunity> result = petImmunityService.getExpiredImmunity(1);

            assertNotNull(result);
            assertEquals(1, result.size());
            verify(petImmunityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("查询过期免疫记录 - 无过期记录")
        void testGetExpiredImmunity_NoExpired() {
            when(petImmunityMapper.selectList(any(LambdaQueryWrapper.class)))
                    .thenReturn(Arrays.asList());

            List<PetImmunity> result = petImmunityService.getExpiredImmunity(1);

            assertNotNull(result);
            assertTrue(result.isEmpty());
            verify(petImmunityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("根据 ID 查询免疫记录功能测试")
    class FindByIdTests {

        @Test
        @DisplayName("根据 ID 查询免疫记录 - 存在")
        void testFindById_Exists() {
            when(petImmunityMapper.selectById(1)).thenReturn(testImmunity);

            PetImmunity result = petImmunityService.findById(1);

            assertNotNull(result);
            assertEquals(1, result.getId());
            verify(petImmunityMapper, times(1)).selectById(1);
        }

        @Test
        @DisplayName("根据 ID 查询免疫记录 - 不存在")
        void testFindById_NotExists() {
            when(petImmunityMapper.selectById(999)).thenReturn(null);

            PetImmunity result = petImmunityService.findById(999);

            assertNull(result);
            verify(petImmunityMapper, times(1)).selectById(999);
        }
    }
}
