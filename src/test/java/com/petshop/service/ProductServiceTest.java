package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.base.AbstractServiceTest;
import com.petshop.entity.Product;
import com.petshop.mapper.ProductMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@DisplayName("ProductService 单元测试")
class ProductServiceTest extends AbstractServiceTest {

    @Mock
    private ProductMapper productMapper;

    @InjectMocks
    private ProductService productService;

    private Product testProduct;

    @BeforeEach
    void setUp() {
        testProduct = new Product();
        testProduct.setId(1);
        testProduct.setName("Test Product");
        testProduct.setDescription("Test Description");
        testProduct.setPrice(new BigDecimal("99.99"));
        testProduct.setStock(100);
        testProduct.setStatus("active");
        testProduct.setCategoryId(1);
        testProduct.setMerchantId(1);
        testProduct.setCreatedAt(LocalDateTime.now());
        testProduct.setUpdatedAt(LocalDateTime.now());
    }

    @Nested
    @DisplayName("商品创建测试")
    class CreateProductTests {

        @Test
        @DisplayName("正常创建商品")
        void testCreate_Success() {
            when(productMapper.insert(any(Product.class))).thenReturn(1);

            Product result = productService.createProduct(testProduct);

            assertThat(result).isNotNull();
            assertThat(result.getName()).isEqualTo("Test Product");
            assertThat(result.getPrice()).isEqualByComparingTo(new BigDecimal("99.99"));
            verify(productMapper, times(1)).insert(any(Product.class));
        }

        @Test
        @DisplayName("创建商品 - 价格为零")
        void testCreate_ZeroPrice() {
            testProduct.setPrice(BigDecimal.ZERO);
            when(productMapper.insert(any(Product.class))).thenReturn(1);

            Product result = productService.createProduct(testProduct);

            assertThat(result).isNotNull();
            assertThat(result.getPrice()).isEqualByComparingTo(BigDecimal.ZERO);
            verify(productMapper, times(1)).insert(any(Product.class));
        }

        @Test
        @DisplayName("创建商品 - 价格为负数")
        void testCreate_NegativePrice() {
            testProduct.setPrice(new BigDecimal("-10.00"));

            assertThatThrownBy(() -> productService.createProduct(testProduct))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("价格不能为负数");

            verify(productMapper, never()).insert(any(Product.class));
        }

        @Test
        @DisplayName("创建商品 - 库存为负数")
        void testCreate_NegativeStock() {
            testProduct.setStock(-10);

            assertThatThrownBy(() -> productService.createProduct(testProduct))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("库存不能为负数");

            verify(productMapper, never()).insert(any(Product.class));
        }

        @ParameterizedTest
        @CsvSource({
                "Product A, 10.00, 50",
                "Product B, 99.99, 100",
                "Product C, 1000.00, 5"
        })
        @DisplayName("参数化测试 - 创建不同商品")
        void testCreate_Parameterized(String name, String price, int stock) {
            Product product = new Product();
            product.setName(name);
            product.setPrice(new BigDecimal(price));
            product.setStock(stock);
            product.setStatus("active");

            when(productMapper.insert(any(Product.class))).thenReturn(1);

            Product result = productService.createProduct(product);

            assertThat(result).isNotNull();
            assertThat(result.getName()).isEqualTo(name);
            assertThat(result.getPrice()).isEqualByComparingTo(new BigDecimal(price));
            assertThat(result.getStock()).isEqualTo(stock);
        }
    }

    @Nested
    @DisplayName("商品查询测试")
    class QueryProductTests {

        @Test
        @DisplayName("根据ID查询商品 - 成功")
        void testFindById_Success() {
            when(productMapper.selectById(1)).thenReturn(testProduct);

            Product result = productService.findById(1);

            assertThat(result).isNotNull();
            assertThat(result.getId()).isEqualTo(1);
            assertThat(result.getName()).isEqualTo("Test Product");
            verify(productMapper, times(1)).selectById(1);
        }

        @Test
        @DisplayName("根据ID查询商品 - 不存在")
        void testFindById_NotFound() {
            when(productMapper.selectById(999)).thenReturn(null);

            Product result = productService.findById(999);

            assertThat(result).isNull();
            verify(productMapper, times(1)).selectById(999);
        }

        @Test
        @DisplayName("根据名称模糊查询")
        void testFindByName() {
            Product product2 = new Product();
            product2.setId(2);
            product2.setName("Test Product 2");

            List<Product> products = Arrays.asList(testProduct, product2);
            when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(products);

            List<Product> result = productService.findByName("Test");

            assertThat(result).hasSize(2);
            assertThat(result).allMatch(p -> p.getName().contains("Test"));
            verify(productMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("根据分类查询商品")
        void testFindByCategory() {
            List<Product> products = Arrays.asList(testProduct);
            when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(products);

            List<Product> result = productService.findByCategoryId(1);

            assertThat(result).hasSize(1);
            assertThat(result.get(0).getCategoryId()).isEqualTo(1);
            verify(productMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("根据商家查询商品")
        void testFindByMerchant() {
            List<Product> products = Arrays.asList(testProduct);
            when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(products);

            List<Product> result = productService.findByMerchantId(1);

            assertThat(result).hasSize(1);
            assertThat(result.get(0).getMerchantId()).isEqualTo(1);
            verify(productMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("查询热门商品")
        void testFindHotProducts() {
            Product hotProduct = new Product();
            hotProduct.setId(2);
            hotProduct.setName("Hot Product");
            hotProduct.setSalesCount(1000);

            List<Product> hotProducts = Arrays.asList(hotProduct, testProduct);
            when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(hotProducts);

            List<Product> result = productService.findHotProducts(10);

            assertThat(result).isNotEmpty();
            verify(productMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }

        @Test
        @DisplayName("查询低价商品")
        void testFindLowPriceProducts() {
            Product cheapProduct = new Product();
            cheapProduct.setId(2);
            cheapProduct.setPrice(new BigDecimal("10.00"));

            List<Product> products = Arrays.asList(cheapProduct, testProduct);
            when(productMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(products);

            List<Product> result = productService.findLowPriceProducts(new BigDecimal("100.00"));

            assertThat(result).isNotEmpty();
            verify(productMapper, times(1)).selectList(any(LambdaQueryWrapper.class));
        }
    }

    @Nested
    @DisplayName("商品更新测试")
    class UpdateProductTests {

        @Test
        @DisplayName("更新商品信息 - 成功")
        void testUpdate_Success() {
            testProduct.setName("Updated Product");
            testProduct.setPrice(new BigDecimal("89.99"));

            when(productMapper.updateById(any(Product.class))).thenReturn(1);

            Product result = productService.update(testProduct);

            assertThat(result).isNotNull();
            assertThat(result.getName()).isEqualTo("Updated Product");
            assertThat(result.getPrice()).isEqualByComparingTo(new BigDecimal("89.99"));
            verify(productMapper, times(1)).updateById(any(Product.class));
        }

        @Test
        @DisplayName("更新商品库存")
        void testUpdateStock() {
            when(productMapper.updateById(any(Product.class))).thenReturn(1);

            boolean result = productService.updateStock(1, 50);

            assertThat(result).isTrue();
            verify(productMapper, times(1)).updateById(any(Product.class));
        }

        @Test
        @DisplayName("增加库存")
        void testIncreaseStock() {
            when(productMapper.selectById(1)).thenReturn(testProduct);
            when(productMapper.updateById(any(Product.class))).thenReturn(1);

            boolean result = productService.increaseStock(1, 10);

            assertThat(result).isTrue();
            verify(productMapper, times(1)).selectById(1);
            verify(productMapper, times(1)).updateById(any(Product.class));
        }

        @Test
        @DisplayName("减少库存 - 成功")
        void testDecreaseStock_Success() {
            when(productMapper.selectById(1)).thenReturn(testProduct);
            when(productMapper.updateById(any(Product.class))).thenReturn(1);

            boolean result = productService.decreaseStock(1, 10);

            assertThat(result).isTrue();
            verify(productMapper, times(1)).selectById(1);
            verify(productMapper, times(1)).updateById(any(Product.class));
        }

        @Test
        @DisplayName("减少库存 - 库存不足")
        void testDecreaseStock_Insufficient() {
            when(productMapper.selectById(1)).thenReturn(testProduct);

            assertThatThrownBy(() -> productService.decreaseStock(1, 200))
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessageContaining("库存不足");

            verify(productMapper, times(1)).selectById(1);
            verify(productMapper, never()).updateById(any(Product.class));
        }

        @Test
        @DisplayName("更新商品状态")
        void testUpdateStatus() {
            when(productMapper.updateById(any(Product.class))).thenReturn(1);

            boolean result = productService.updateStatus(1, "inactive");

            assertThat(result).isTrue();
            verify(productMapper, times(1)).updateById(any(Product.class));
        }
    }

    @Nested
    @DisplayName("商品删除测试")
    class DeleteProductTests {

        @Test
        @DisplayName("删除商品 - 成功")
        void testDelete_Success() {
            when(productMapper.deleteById(1)).thenReturn(1);

            boolean result = productService.delete(1);

            assertThat(result).isTrue();
            verify(productMapper, times(1)).deleteById(1);
        }

        @Test
        @DisplayName("删除商品 - 不存在")
        void testDelete_NotFound() {
            when(productMapper.deleteById(999)).thenReturn(0);

            boolean result = productService.delete(999);

            assertThat(result).isFalse();
            verify(productMapper, times(1)).deleteById(999);
        }
    }

    @Nested
    @DisplayName("商品库存管理测试")
    class StockManagementTests {

        @Test
        @DisplayName("检查库存充足")
        void testCheckStock_Sufficient() {
            when(productMapper.selectById(1)).thenReturn(testProduct);

            boolean result = productService.checkStock(1, 50);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("检查库存不足")
        void testCheckStock_Insufficient() {
            when(productMapper.selectById(1)).thenReturn(testProduct);

            boolean result = productService.checkStock(1, 200);

            assertThat(result).isFalse();
        }

        @Test
        @DisplayName("检查库存 - 商品不存在")
        void testCheckStock_NotFound() {
            when(productMapper.selectById(999)).thenReturn(null);

            boolean result = productService.checkStock(999, 10);

            assertThat(result).isFalse();
        }

        @ParameterizedTest
        @ValueSource(ints = {0, 1, 50, 99, 100})
        @DisplayName("参数化测试 - 检查不同库存数量")
        void testCheckStock_Parameterized(int quantity) {
            when(productMapper.selectById(1)).thenReturn(testProduct);

            boolean result = productService.checkStock(1, quantity);

            assertThat(result).isTrue();
        }
    }

    @Nested
    @DisplayName("商品价格管理测试")
    class PriceManagementTests {

        @Test
        @DisplayName("更新价格 - 成功")
        void testUpdatePrice_Success() {
            BigDecimal newPrice = new BigDecimal("79.99");
            when(productMapper.updateById(any(Product.class))).thenReturn(1);

            boolean result = productService.updatePrice(1, newPrice);

            assertThat(result).isTrue();
            verify(productMapper, times(1)).updateById(any(Product.class));
        }

        @Test
        @DisplayName("更新价格 - 价格为负")
        void testUpdatePrice_Negative() {
            BigDecimal negativePrice = new BigDecimal("-10.00");

            assertThatThrownBy(() -> productService.updatePrice(1, negativePrice))
                    .isInstanceOf(IllegalArgumentException.class)
                    .hasMessageContaining("价格不能为负数");

            verify(productMapper, never()).updateById(any(Product.class));
        }

        @Test
        @DisplayName("计算折扣价格")
        void testCalculateDiscountPrice() {
            BigDecimal originalPrice = new BigDecimal("100.00");
            BigDecimal discount = new BigDecimal("0.8");

            BigDecimal result = productService.calculateDiscountPrice(originalPrice, discount);

            assertThat(result).isEqualByComparingTo(new BigDecimal("80.00"));
        }

        @Test
        @DisplayName("比较价格")
        void testComparePrice() {
            Product product1 = new Product();
            product1.setPrice(new BigDecimal("100.00"));

            Product product2 = new Product();
            product2.setPrice(new BigDecimal("200.00"));

            int result = productService.comparePrice(product1, product2);

            assertThat(result).isNegative();
        }
    }

    @Nested
    @DisplayName("边界条件测试")
    class BoundaryTests {

        @Test
        @DisplayName("库存为零")
        void testZeroStock() {
            testProduct.setStock(0);
            when(productMapper.selectById(1)).thenReturn(testProduct);

            boolean result = productService.checkStock(1, 1);

            assertThat(result).isFalse();
        }

        @Test
        @DisplayName("价格为最大值")
        void testMaxPrice() {
            BigDecimal maxPrice = new BigDecimal("999999.99");
            testProduct.setPrice(maxPrice);
            when(productMapper.insert(any(Product.class))).thenReturn(1);

            Product result = productService.createProduct(testProduct);

            assertThat(result.getPrice()).isEqualByComparingTo(maxPrice);
        }

        @Test
        @DisplayName("名称长度边界")
        void testNameLengthBoundary() {
            String longName = "a".repeat(255);
            testProduct.setName(longName);
            when(productMapper.insert(any(Product.class))).thenReturn(1);

            Product result = productService.createProduct(testProduct);

            assertThat(result.getName()).hasSize(255);
        }
    }
}
