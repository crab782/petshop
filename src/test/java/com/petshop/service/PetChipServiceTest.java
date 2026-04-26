package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.PetChip;
import com.petshop.mapper.PetChipMapper;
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
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 宠物芯片服务单元测试类
 * 测试 PetChipService 的所有功能方法
 * 重点测试 GB/T 23771-2009 标准（15 位数字编码）的验证
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("PetChipService 单元测试")
class PetChipServiceTest {

    @Mock
    private PetChipMapper petChipMapper;

    @InjectMocks
    private PetChipService petChipService;

    private PetChip testPetChip;

    @BeforeEach
    void setUp() {
        // 创建测试数据 - 使用符合国标的 15 位芯片编码
        testPetChip = new PetChip();
        testPetChip.setId(1);
        testPetChip.setChipCode("123456789012345"); // 15 位数字，符合 GB/T 23771-2009
        testPetChip.setPetId(1);
        testPetChip.setImplantDate(LocalDateTime.now());
        testPetChip.setImplantLocation("测试宠物医院");
        testPetChip.setChipBrand("TestBrand");
        testPetChip.setIsActive(true);
        testPetChip.setCreatedAt(LocalDateTime.now());
        testPetChip.setUpdatedAt(LocalDateTime.now());
    }

    @Nested
    @DisplayName("芯片编码验证功能测试 - GB/T 23771-2009 标准")
    class ValidateChipCodeTests {

        @Test
        @DisplayName("验证合法的 15 位芯片编码")
        void testValidateChipCode_Valid15Digits() {
            Map<String, Object> result = petChipService.validateChipCode("123456789012345");

            assertTrue((Boolean) result.get("valid"));
            assertEquals("芯片编码格式正确", result.get("message"));
        }

        @Test
        @DisplayName("验证空编码")
        void testValidateChipCode_Empty() {
            Map<String, Object> result = petChipService.validateChipCode("");

            assertFalse((Boolean) result.get("valid"));
            assertEquals("芯片编码不能为空", result.get("message"));
        }

        @Test
        @DisplayName("验证 null 编码")
        void testValidateChipCode_Null() {
            Map<String, Object> result = petChipService.validateChipCode(null);

            assertFalse((Boolean) result.get("valid"));
            assertEquals("芯片编码不能为空", result.get("message"));
        }

        @Test
        @DisplayName("验证位数不足的编码")
        void testValidateChipCode_TooShort() {
            Map<String, Object> result = petChipService.validateChipCode("12345678901234"); // 14 位

            assertFalse((Boolean) result.get("valid"));
            assertEquals("芯片编码必须符合 GB/T 23771-2009 标准（15 位数字）", result.get("message"));
        }

        @Test
        @DisplayName("验证位数超出的编码")
        void testValidateChipCode_TooLong() {
            Map<String, Object> result = petChipService.validateChipCode("1234567890123456"); // 16 位

            assertFalse((Boolean) result.get("valid"));
            assertEquals("芯片编码必须符合 GB/T 23771-2009 标准（15 位数字）", result.get("message"));
        }

        @Test
        @DisplayName("验证包含字母的编码")
        void testValidateChipCode_WithLetters() {
            Map<String, Object> result = petChipService.validateChipCode("12345678901234A");

            assertFalse((Boolean) result.get("valid"));
            assertEquals("芯片编码必须符合 GB/T 23771-2009 标准（15 位数字）", result.get("message"));
        }

        @Test
        @DisplayName("验证包含特殊字符的编码")
        void testValidateChipCode_WithSpecialChars() {
            Map<String, Object> result = petChipService.validateChipCode("12345678901234-");

            assertFalse((Boolean) result.get("valid"));
            assertEquals("芯片编码必须符合 GB/T 23771-2009 标准（15 位数字）", result.get("message"));
        }
    }

    @Nested
    @DisplayName("按编码查询芯片功能测试")
    class GetChipByCodeTests {

        @Test
        @DisplayName("根据编码查询芯片 - 存在")
        void testGetChipByCode_Exists() {
            when(petChipMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testPetChip);

            PetChip result = petChipService.getChipByCode("123456789012345");

            assertNotNull(result);
            assertEquals("123456789012345", result.getChipCode());
            verify(petChipMapper, times(1)).selectOne(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("根据编码查询芯片 - 不存在")
        void testGetChipByCode_NotExists() {
            when(petChipMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);

            PetChip result = petChipService.getChipByCode("999999999999999");

            assertNull(result);
            verify(petChipMapper, times(1)).selectOne(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("按宠物 ID 查询芯片功能测试")
    class GetChipByPetIdTests {

        @Test
        @DisplayName("根据宠物 ID 查询芯片 - 存在")
        void testGetChipByPetId_Exists() {
            when(petChipMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testPetChip);

            PetChip result = petChipService.getChipByPetId(1);

            assertNotNull(result);
            assertEquals(1, result.getPetId());
            verify(petChipMapper, times(1)).selectOne(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("根据宠物 ID 查询芯片 - 不存在")
        void testGetChipByPetId_NotExists() {
            when(petChipMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);

            PetChip result = petChipService.getChipByPetId(999);

            assertNull(result);
            verify(petChipMapper, times(1)).selectOne(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("创建芯片记录功能测试")
    class CreateChipTests {

        @Test
        @DisplayName("正常创建芯片记录")
        void testCreate_Success() {
            PetChip newChip = new PetChip();
            newChip.setChipCode("987654321098765");
            newChip.setPetId(1);

            when(petChipMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);
            when(petChipMapper.insert(any(PetChip.class))).thenReturn(1);

            PetChip result = petChipService.create(newChip);

            assertNotNull(result);
            assertEquals("987654321098765", result.getChipCode());
            verify(petChipMapper, times(1)).insert(any(PetChip.class));
        }

        @Test
        @DisplayName("创建芯片记录 - 编码格式不合法")
        void testCreate_InvalidChipCode() {
            PetChip newChip = new PetChip();
            newChip.setChipCode("INVALID");
            newChip.setPetId(1);

            assertThrows(IllegalArgumentException.class, () -> {
                petChipService.create(newChip);
            });

            verify(petChipMapper, never()).insert(any(PetChip.class));
        }

        @Test
        @DisplayName("创建芯片记录 - 编码已存在")
        void testCreate_ChipCodeExists() {
            PetChip newChip = new PetChip();
            newChip.setChipCode("123456789012345");
            newChip.setPetId(2);

            when(petChipMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testPetChip);

            assertThrows(IllegalArgumentException.class, () -> {
                petChipService.create(newChip);
            });

            verify(petChipMapper, never()).insert(any(PetChip.class));
        }
    }

    @Nested
    @DisplayName("根据 ID 查询芯片功能测试")
    class FindByIdTests {

        @Test
        @DisplayName("根据 ID 查询芯片 - 存在")
        void testFindById_Exists() {
            when(petChipMapper.selectById(1)).thenReturn(testPetChip);

            PetChip result = petChipService.findById(1);

            assertNotNull(result);
            assertEquals(1, result.getId());
            verify(petChipMapper, times(1)).selectById(1);
        }

        @Test
        @DisplayName("根据 ID 查询芯片 - 不存在")
        void testFindById_NotExists() {
            when(petChipMapper.selectById(999)).thenReturn(null);

            PetChip result = petChipService.findById(999);

            assertNull(result);
            verify(petChipMapper, times(1)).selectById(999);
        }
    }

    @Nested
    @DisplayName("更新芯片信息功能测试")
    class UpdateChipTests {

        @Test
        @DisplayName("正常更新芯片信息")
        void testUpdate_Success() {
            testPetChip.setChipBrand("UpdatedBrand");
            when(petChipMapper.updateById(any(PetChip.class))).thenReturn(1);

            PetChip result = petChipService.update(testPetChip);

            assertNotNull(result);
            assertEquals("UpdatedBrand", result.getChipBrand());
            verify(petChipMapper, times(1)).updateById(testPetChip);
        }

        @Test
        @DisplayName("更新芯片时自动更新时间戳")
        void testUpdate_SetsUpdatedAt() {
            ArgumentCaptor<PetChip> captor = ArgumentCaptor.forClass(PetChip.class);
            when(petChipMapper.updateById(captor.capture())).thenReturn(1);

            petChipService.update(testPetChip);

            PetChip captured = captor.getValue();
            assertNotNull(captured.getUpdatedAt());
            assertTrue(captured.getUpdatedAt().isBefore(LocalDateTime.now().plusSeconds(1)));
        }
    }

    @Nested
    @DisplayName("激活芯片功能测试")
    class ActivateChipTests {

        @Test
        @DisplayName("正常激活芯片")
        void testActivate_Success() {
            testPetChip.setIsActive(false);
            when(petChipMapper.selectById(1)).thenReturn(testPetChip);
            when(petChipMapper.updateById(any(PetChip.class))).thenReturn(1);

            boolean result = petChipService.activate(1);

            assertTrue(result);
            assertTrue(testPetChip.getIsActive());
            verify(petChipMapper, times(1)).updateById(any(PetChip.class));
        }

        @Test
        @DisplayName("激活芯片 - 芯片不存在")
        void testActivate_NotExists() {
            when(petChipMapper.selectById(999)).thenReturn(null);

            boolean result = petChipService.activate(999);

            assertFalse(result);
            verify(petChipMapper, never()).updateById(any(PetChip.class));
        }
    }

    @Nested
    @DisplayName("删除芯片记录功能测试")
    class DeleteChipTests {

        @Test
        @DisplayName("正常删除芯片记录")
        void testDelete_Success() {
            when(petChipMapper.deleteById(1)).thenReturn(1);

            petChipService.delete(1);

            verify(petChipMapper, times(1)).deleteById(1);
        }

        @Test
        @DisplayName("删除不存在的芯片记录")
        void testDelete_NotExists() {
            when(petChipMapper.deleteById(999)).thenReturn(0);

            petChipService.delete(999);

            verify(petChipMapper, times(1)).deleteById(999);
        }
    }
}
