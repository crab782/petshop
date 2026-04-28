package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.base.AbstractServiceTest;
import com.petshop.entity.Merchant;
import com.petshop.mapper.MerchantMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

@DisplayName("MerchantService 单元测试")
class MerchantServiceTest extends AbstractServiceTest {

    @Mock
    private MerchantMapper merchantMapper;

    @InjectMocks
    private MerchantService merchantService;

    private Merchant testMerchant;

    @BeforeEach
    void setUp() {
        testMerchant = new Merchant();
        testMerchant.setId(1);
        testMerchant.setName("Test Merchant");
        testMerchant.setEmail("merchant@example.com");
        testMerchant.setPhone("13900139000");
        testMerchant.setStatus("active");
        testMerchant.setRating(new BigDecimal("4.5"));
        testMerchant.setCreatedAt(LocalDateTime.now());
        testMerchant.setUpdatedAt(LocalDateTime.now());
    }

    @Nested
    @DisplayName("商家创建测试")
    class CreateMerchantTests {

        @Test
        @DisplayName("正常创建商家")
        void testCreate_Success() {
            when(merchantMapper.insert(any(Merchant.class))).thenReturn(1);

            Merchant result = merchantService.createMerchant(testMerchant);

            assertThat(result).isNotNull();
            assertThat(result.getName()).isEqualTo("Test Merchant");
            assertThat(result.getEmail()).isEqualTo("merchant@example.com");
            verify(merchantMapper, times(1)).insert(any(Merchant.class));
        }

        @Test
        @DisplayName("创建商家 - 验证默认状态")
        void testCreate_DefaultStatus() {
            Merchant newMerchant = new Merchant();
            newMerchant.setName("New Merchant");
            newMerchant.setEmail("new@example.com");

            when(merchantMapper.insert(any(Merchant.class))).thenReturn(1);

            Merchant result = merchantService.createMerchant(newMerchant);

            assertThat(result).isNotNull();
            verify(merchantMapper, times(1)).insert(any(Merchant.class));
        }

        @Test
        @DisplayName("创建商家 - 重复邮箱")
        void testCreate_DuplicateEmail() {
            when(merchantMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testMerchant);

            assertThatThrownBy(() -> merchantService.createMerchant(testMerchant))
                    .isInstanceOf(RuntimeException.class)
                    .hasMessageContaining("邮箱已存在");

            verify(merchantMapper, never()).insert(any(Merchant.class));
        }
    }

    @Nested
    @DisplayName("商家查询测试")
    class QueryMerchantTests {

        @Test
        @DisplayName("根据ID查询商家 - 成功")
        void testFindById_Success() {
            when(merchantMapper.selectById(1)).thenReturn(testMerchant);

            Merchant result = merchantService.findById(1);

            assertThat(result).isNotNull();
            assertThat(result.getId()).isEqualTo(1);
            assertThat(result.getName()).isEqualTo("Test Merchant");
            verify(merchantMapper, times(1)).selectById(1);
        }

        @Test
        @DisplayName("根据ID查询商家 - 不存在")
        void testFindById_NotFound() {
            when(merchantMapper.selectById(999)).thenReturn(null);

            Merchant result = merchantService.findById(999);

            assertThat(result).isNull();
            verify(merchantMapper, times(1)).selectById(999);
        }

        @Test
        @DisplayName("根据邮箱查询商家 - 成功")
        void testFindByEmail_Success() {
            when(merchantMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testMerchant);

            Merchant result = merchantService.findByEmail("merchant@example.com");

            assertThat(result).isNotNull();
            assertThat(result.getEmail()).isEqualTo("merchant@example.com");
            verify(merchantMapper, times(1)).selectOne(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("查询所有商家 - 成功")
        void testFindAll_Success() {
            Merchant merchant2 = new Merchant();
            merchant2.setId(2);
            merchant2.setName("Merchant 2");

            List<Merchant> merchants = Arrays.asList(testMerchant, merchant2);
            when(merchantMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(merchants);

            List<Merchant> result = merchantService.findAll();

            assertThat(result).hasSize(2);
            assertThat(result.get(0).getName()).isEqualTo("Test Merchant");
            assertThat(result.get(1).getName()).isEqualTo("Merchant 2");
            verify(merchantMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("分页查询商家 - 成功")
        void testFindAll_Pageable() {
            Page<Merchant> mockPage = new Page<>(1, 10);
            mockPage.setRecords(Arrays.asList(testMerchant));
            mockPage.setTotal(1);

            when(merchantMapper.selectPage(any(Page.class), any(LambdaQueryWrapper.class))).thenReturn(mockPage);

            Page<Merchant> result = merchantService.findAll(1, 10);

            assertThat(result.getRecords()).hasSize(1);
            assertThat(result.getTotal()).isEqualTo(1);
            verify(merchantMapper, times(1)).selectPage(any(Page.class), any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("根据状态查询商家")
        void testFindByStatus() {
            Merchant activeMerchant = new Merchant();
            activeMerchant.setId(2);
            activeMerchant.setStatus("active");

            List<Merchant> activeMerchants = Arrays.asList(testMerchant, activeMerchant);
            when(merchantMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(activeMerchants);

            List<Merchant> result = merchantService.findByStatus("active");

            assertThat(result).hasSize(2);
            assertThat(result).allMatch(m -> "active".equals(m.getStatus()));
            verify(merchantMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("商家更新测试")
    class UpdateMerchantTests {

        @Test
        @DisplayName("更新商家信息 - 成功")
        void testUpdate_Success() {
            testMerchant.setName("Updated Merchant");
            testMerchant.setPhone("13800138000");

            when(merchantMapper.updateById(any(Merchant.class))).thenReturn(1);

            Merchant result = merchantService.update(testMerchant);

            assertThat(result).isNotNull();
            assertThat(result.getName()).isEqualTo("Updated Merchant");
            assertThat(result.getPhone()).isEqualTo("13800138000");
            verify(merchantMapper, times(1)).updateById(any(Merchant.class));
        }

        @Test
        @DisplayName("更新商家状态")
        void testUpdateStatus() {
            when(merchantMapper.updateById(any(Merchant.class))).thenReturn(1);

            boolean result = merchantService.updateStatus(1, "inactive");

            assertThat(result).isTrue();
            verify(merchantMapper, times(1)).updateById(any(Merchant.class));
        }

        @Test
        @DisplayName("更新商家评分")
        void testUpdateRating() {
            BigDecimal newRating = new BigDecimal("4.8");
            when(merchantMapper.updateById(any(Merchant.class))).thenReturn(1);

            boolean result = merchantService.updateRating(1, newRating);

            assertThat(result).isTrue();
            verify(merchantMapper, times(1)).updateById(any(Merchant.class));
        }
    }

    @Nested
    @DisplayName("商家删除测试")
    class DeleteMerchantTests {

        @Test
        @DisplayName("删除商家 - 成功")
        void testDelete_Success() {
            when(merchantMapper.deleteById(1)).thenReturn(1);

            boolean result = merchantService.delete(1);

            assertThat(result).isTrue();
            verify(merchantMapper, times(1)).deleteById(1);
        }

        @Test
        @DisplayName("删除商家 - 不存在")
        void testDelete_NotFound() {
            when(merchantMapper.deleteById(999)).thenReturn(0);

            boolean result = merchantService.delete(999);

            assertThat(result).isFalse();
            verify(merchantMapper, times(1)).deleteById(999);
        }
    }

    @Nested
    @DisplayName("商家业务逻辑测试")
    class BusinessLogicTests {

        @Test
        @DisplayName("检查商家是否存在 - 存在")
        void testExists_True() {
            when(merchantMapper.selectById(1)).thenReturn(testMerchant);

            boolean result = merchantService.exists(1);

            assertThat(result).isTrue();
            verify(merchantMapper, times(1)).selectById(1);
        }

        @Test
        @DisplayName("检查商家是否存在 - 不存在")
        void testExists_False() {
            when(merchantMapper.selectById(999)).thenReturn(null);

            boolean result = merchantService.exists(999);

            assertThat(result).isFalse();
            verify(merchantMapper, times(1)).selectById(999);
        }

        @Test
        @DisplayName("验证商家邮箱格式")
        void testValidateEmail() {
            assertThat(merchantService.isValidEmail("test@example.com")).isTrue();
            assertThat(merchantService.isValidEmail("invalid-email")).isFalse();
            assertThat(merchantService.isValidEmail("")).isFalse();
            assertThat(merchantService.isValidEmail(null)).isFalse();
        }

        @Test
        @DisplayName("验证商家电话格式")
        void testValidatePhone() {
            assertThat(merchantService.isValidPhone("13800138000")).isTrue();
            assertThat(merchantService.isValidPhone("12345")).isFalse();
            assertThat(merchantService.isValidPhone("")).isFalse();
            assertThat(merchantService.isValidPhone(null)).isFalse();
        }
    }
}
