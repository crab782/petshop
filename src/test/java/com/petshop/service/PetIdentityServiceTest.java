package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.PetIdentity;
import com.petshop.mapper.PetIdentityMapper;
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
import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * 宠物身份服务单元测试类
 * 测试 PetIdentityService 的所有功能方法
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("PetIdentityService 单元测试")
class PetIdentityServiceTest {

    @Mock
    private PetIdentityMapper petIdentityMapper;

    @InjectMocks
    private PetIdentityService petIdentityService;

    private PetIdentity testPetIdentity;

    @BeforeEach
    void setUp() {
        // 创建测试数据
        testPetIdentity = new PetIdentity();
        testPetIdentity.setId(1);
        testPetIdentity.setUserId(1);
        testPetIdentity.setName("测试宠物");
        testPetIdentity.setType("狗");
        testPetIdentity.setBreed("金毛");
        testPetIdentity.setAge(24);
        testPetIdentity.setGender("male");
        testPetIdentity.setColor("金色");
        testPetIdentity.setWeight(15.5);
        testPetIdentity.setHealthStatus("healthy");
        testPetIdentity.setSterilizationStatus(false);
        testPetIdentity.setDescription("一只可爱的金毛");
        testPetIdentity.setAvatar("http://example.com/pet.jpg");
        testPetIdentity.setIsLost(false);
        testPetIdentity.setChipId(1);
        testPetIdentity.setCreatedAt(LocalDateTime.now());
        testPetIdentity.setUpdatedAt(LocalDateTime.now());
    }

    @Nested
    @DisplayName("创建宠物身份功能测试")
    class CreateIdentityTests {

        @Test
        @DisplayName("正常创建宠物身份档案")
        void testCreate_Success() {
            PetIdentity newIdentity = new PetIdentity();
            newIdentity.setUserId(1);
            newIdentity.setName("新宠物");
            newIdentity.setType("猫");

            when(petIdentityMapper.insert(any(PetIdentity.class))).thenReturn(1);

            PetIdentity result = petIdentityService.create(newIdentity);

            assertNotNull(result);
            assertEquals("新宠物", result.getName());
            assertEquals("猫", result.getType());
            assertNotNull(result.getCreatedAt());
            assertNotNull(result.getUpdatedAt());
            verify(petIdentityMapper, times(1)).insert(any(PetIdentity.class));
        }

        @Test
        @DisplayName("创建宠物身份时自动设置时间戳")
        void testCreate_SetsTimestamps() {
            PetIdentity newIdentity = new PetIdentity();
            newIdentity.setUserId(1);
            newIdentity.setName("新宠物");

            ArgumentCaptor<PetIdentity> captor = ArgumentCaptor.forClass(PetIdentity.class);
            when(petIdentityMapper.insert(captor.capture())).thenReturn(1);

            petIdentityService.create(newIdentity);

            PetIdentity captured = captor.getValue();
            assertNotNull(captured.getCreatedAt());
            assertNotNull(captured.getUpdatedAt());
            assertTrue(captured.getCreatedAt().isBefore(LocalDateTime.now().plusSeconds(1)));
        }
    }

    @Nested
    @DisplayName("查询宠物身份功能测试")
    class FindIdentityTests {

        @Test
        @DisplayName("根据 ID 查询宠物身份 - 存在")
        void testFindById_Exists() {
            when(petIdentityMapper.selectById(1)).thenReturn(testPetIdentity);

            PetIdentity result = petIdentityService.findById(1);

            assertNotNull(result);
            assertEquals(1, result.getId());
            assertEquals("测试宠物", result.getName());
            verify(petIdentityMapper, times(1)).selectById(1);
        }

        @Test
        @DisplayName("根据 ID 查询宠物身份 - 不存在")
        void testFindById_NotExists() {
            when(petIdentityMapper.selectById(999)).thenReturn(null);

            PetIdentity result = petIdentityService.findById(999);

            assertNull(result);
            verify(petIdentityMapper, times(1)).selectById(999);
        }

        @Test
        @DisplayName("根据用户 ID 查询宠物身份列表")
        void testFindByUserId() {
            List<PetIdentity> identities = Arrays.asList(testPetIdentity);
            when(petIdentityMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(identities);

            List<PetIdentity> result = petIdentityService.findByUserId(1);

            assertNotNull(result);
            assertEquals(1, result.size());
            assertEquals(1, result.get(0).getUserId());
            verify(petIdentityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("根据用户 ID 查询宠物身份列表 - 空列表")
        void testFindByUserId_EmptyList() {
            when(petIdentityMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(Collections.emptyList());

            List<PetIdentity> result = petIdentityService.findByUserId(999);

            assertNotNull(result);
            assertTrue(result.isEmpty());
            verify(petIdentityMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("多条件搜索功能测试")
    class SearchIdentityTests {

        @Test
        @DisplayName("无过滤条件搜索")
        void testSearch_NoFilters() {
            Page<PetIdentity> page = new Page<>(1, 10);
            page.setRecords(Arrays.asList(testPetIdentity));
            page.setTotal(1);

            when(petIdentityMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(page);

            Map<String, Object> result = petIdentityService.search(null, null, null, null, null, 1, 10);

            assertNotNull(result);
            assertEquals(1L, result.get("total"));
            assertEquals(1, result.get("page"));
            assertEquals(10, result.get("pageSize"));
            verify(petIdentityMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("按用户 ID 筛选")
        void testSearch_ByUserId() {
            Page<PetIdentity> page = new Page<>(1, 10);
            page.setRecords(Arrays.asList(testPetIdentity));
            page.setTotal(1);

            when(petIdentityMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(page);

            Map<String, Object> result = petIdentityService.search(1, null, null, null, null, 1, 10);

            assertNotNull(result);
            assertEquals(1L, result.get("total"));
            verify(petIdentityMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("按宠物名称模糊搜索")
        void testSearch_ByPetName() {
            Page<PetIdentity> page = new Page<>(1, 10);
            page.setRecords(Arrays.asList(testPetIdentity));
            page.setTotal(1);

            when(petIdentityMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(page);

            Map<String, Object> result = petIdentityService.search(null, "测试", null, null, null, 1, 10);

            assertNotNull(result);
            assertEquals(1L, result.get("total"));
            verify(petIdentityMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("按宠物类型筛选")
        void testSearch_ByPetType() {
            Page<PetIdentity> page = new Page<>(1, 10);
            page.setRecords(Arrays.asList(testPetIdentity));
            page.setTotal(1);

            when(petIdentityMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(page);

            Map<String, Object> result = petIdentityService.search(null, null, "狗", null, null, 1, 10);

            assertNotNull(result);
            assertEquals(1L, result.get("total"));
            verify(petIdentityMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("按健康状况筛选")
        void testSearch_ByHealthStatus() {
            Page<PetIdentity> page = new Page<>(1, 10);
            page.setRecords(Arrays.asList(testPetIdentity));
            page.setTotal(1);

            when(petIdentityMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(page);

            Map<String, Object> result = petIdentityService.search(null, null, null, "healthy", null, 1, 10);

            assertNotNull(result);
            assertEquals(1L, result.get("total"));
            verify(petIdentityMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("按走失状态筛选")
        void testSearch_ByLostStatus() {
            Page<PetIdentity> page = new Page<>(1, 10);
            page.setRecords(Arrays.asList(testPetIdentity));
            page.setTotal(1);

            when(petIdentityMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(page);

            Map<String, Object> result = petIdentityService.search(null, null, null, null, false, 1, 10);

            assertNotNull(result);
            assertEquals(1L, result.get("total"));
            verify(petIdentityMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("更新宠物身份功能测试")
    class UpdateIdentityTests {

        @Test
        @DisplayName("正常更新宠物身份档案")
        void testUpdate_Success() {
            testPetIdentity.setName("更新后的名字");
            when(petIdentityMapper.updateById(any(PetIdentity.class))).thenReturn(1);

            PetIdentity result = petIdentityService.update(testPetIdentity);

            assertNotNull(result);
            assertEquals("更新后的名字", result.getName());
            verify(petIdentityMapper, times(1)).updateById(testPetIdentity);
        }

        @Test
        @DisplayName("更新宠物身份时自动更新时间戳")
        void testUpdate_SetsUpdatedAt() {
            ArgumentCaptor<PetIdentity> captor = ArgumentCaptor.forClass(PetIdentity.class);
            when(petIdentityMapper.updateById(captor.capture())).thenReturn(1);

            petIdentityService.update(testPetIdentity);

            PetIdentity captured = captor.getValue();
            assertNotNull(captured.getUpdatedAt());
            assertTrue(captured.getUpdatedAt().isBefore(LocalDateTime.now().plusSeconds(1)));
        }
    }

    @Nested
    @DisplayName("删除宠物身份功能测试")
    class DeleteIdentityTests {

        @Test
        @DisplayName("正常删除宠物身份档案")
        void testDelete_Success() {
            when(petIdentityMapper.deleteById(1)).thenReturn(1);

            petIdentityService.delete(1);

            verify(petIdentityMapper, times(1)).deleteById(1);
        }

        @Test
        @DisplayName("删除不存在的宠物身份档案")
        void testDelete_NotExists() {
            when(petIdentityMapper.deleteById(999)).thenReturn(0);

            petIdentityService.delete(999);

            verify(petIdentityMapper, times(1)).deleteById(999);
        }
    }

    @Nested
    @DisplayName("生成电子档案功能测试")
    class GenerateArchiveTests {

        @Test
        @DisplayName("正常生成宠物电子档案")
        void testGenerateArchive_Success() {
            when(petIdentityMapper.selectById(1)).thenReturn(testPetIdentity);

            Map<String, Object> archive = petIdentityService.generateArchive(1);

            assertNotNull(archive);
            assertTrue(archive.containsKey("basicInfo"));
            assertTrue(archive.containsKey("generatedAt"));
            assertTrue(archive.containsKey("archiveId"));
            assertEquals(testPetIdentity, archive.get("basicInfo"));
            assertTrue(((String) archive.get("archiveId")).startsWith("ARCHIVE-"));
        }

        @Test
        @DisplayName("生成电子档案 - 宠物不存在")
        void testGenerateArchive_NotExists() {
            when(petIdentityMapper.selectById(999)).thenReturn(null);

            Map<String, Object> archive = petIdentityService.generateArchive(999);

            assertNull(archive);
        }
    }

    @Nested
    @DisplayName("走失登记功能测试")
    class LostRegistrationTests {

        @Test
        @DisplayName("正常登记宠物走失")
        void testRegisterLost_Success() {
            when(petIdentityMapper.selectById(1)).thenReturn(testPetIdentity);
            when(petIdentityMapper.updateById(any(PetIdentity.class))).thenReturn(1);

            boolean result = petIdentityService.registerLost(
                    1,
                    LocalDateTime.now(),
                    "测试地点",
                    "测试描述"
            );

            assertTrue(result);
            assertTrue(testPetIdentity.getIsLost());
            verify(petIdentityMapper, times(1)).updateById(any(PetIdentity.class));
        }

        @Test
        @DisplayName("登记走失 - 宠物不存在")
        void testRegisterLost_NotExists() {
            when(petIdentityMapper.selectById(999)).thenReturn(null);

            boolean result = petIdentityService.registerLost(
                    999,
                    LocalDateTime.now(),
                    "测试地点",
                    "测试描述"
            );

            assertFalse(result);
            verify(petIdentityMapper, never()).updateById(any(PetIdentity.class));
        }
    }

    @Nested
    @DisplayName("标记已找到功能测试")
    class MarkFoundTests {

        @Test
        @DisplayName("正常标记宠物已找到")
        void testMarkFound_Success() {
            testPetIdentity.setIsLost(true);
            when(petIdentityMapper.selectById(1)).thenReturn(testPetIdentity);
            when(petIdentityMapper.updateById(any(PetIdentity.class))).thenReturn(1);

            boolean result = petIdentityService.markFound(1);

            assertTrue(result);
            assertFalse(testPetIdentity.getIsLost());
            verify(petIdentityMapper, times(1)).updateById(any(PetIdentity.class));
        }

        @Test
        @DisplayName("标记已找到 - 宠物不存在")
        void testMarkFound_NotExists() {
            when(petIdentityMapper.selectById(999)).thenReturn(null);

            boolean result = petIdentityService.markFound(999);

            assertFalse(result);
            verify(petIdentityMapper, never()).updateById(any(PetIdentity.class));
        }
    }
}
