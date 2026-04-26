package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.AuctionBid;
import com.petshop.entity.Product;
import com.petshop.entity.ProductOrder;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.AuctionBidMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.impl.AuctionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("拍卖逻辑测试")
class AuctionServiceTest {

    @Mock
    private AuctionBidMapper auctionBidMapper;

    @Mock
    private ProductMapper productMapper;

    @Mock
    private ProductOrderService productOrderService;

    @InjectMocks
    private AuctionServiceImpl auctionService;

    private Product testProduct;
    private AuctionBid testBid;

    @BeforeEach
    void setUp() {
        testProduct = new Product();
        testProduct.setId(1);
        testProduct.setMerchantId(1);
        testProduct.setName("拍卖商品");
        testProduct.setTradeMode("auction");
        testProduct.setStatus("enabled");
        testProduct.setAuctionConfig("{\"startPrice\":100,\"increment\":10,\"endTime\":\"2026-12-31T23:59:59\"}");

        testBid = new AuctionBid();
        testBid.setId(1L);
        testBid.setProductId(1);
        testBid.setUserId(1);
        testBid.setBidAmount(new BigDecimal("150.00"));
        testBid.setIsHighest(true);
        testBid.setStatus("active");
        testBid.setIsWinner(false);
    }

    @Test
    @DisplayName("竞拍出价 - 成功")
    void testPlaceBid_Success() {
        when(productMapper.selectById(1)).thenReturn(testProduct);
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);
        when(auctionBidMapper.insert(any(AuctionBid.class))).thenReturn(1);

        AuctionBid result = auctionService.placeBid(1, 2, new BigDecimal("200.00"));

        assertNotNull(result);
        assertEquals(new BigDecimal("200.00"), result.getBidAmount());
        assertTrue(result.getIsHighest());
        verify(auctionBidMapper, times(1)).insert(any(AuctionBid.class));
    }

    @Test
    @DisplayName("竞拍出价 - 商品不存在")
    void testPlaceBid_ProductNotFound() {
        when(productMapper.selectById(1)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            auctionService.placeBid(1, 2, new BigDecimal("200.00"));
        });

        assertEquals("商品不存在", exception.getMessage());
    }

    @Test
    @DisplayName("竞拍出价 - 不是拍卖商品")
    void testPlaceBid_NotAuctionProduct() {
        testProduct.setTradeMode("fixed");
        when(productMapper.selectById(1)).thenReturn(testProduct);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            auctionService.placeBid(1, 2, new BigDecimal("200.00"));
        });

        assertEquals("该商品不是拍卖商品", exception.getMessage());
    }

    @Test
    @DisplayName("竞拍出价 - 拍卖已结束")
    void testPlaceBid_AuctionEnded() {
        testProduct.setAuctionConfig("{\"startPrice\":100,\"increment\":10,\"endTime\":\"2020-01-01T00:00:00\"}");
        when(productMapper.selectById(1)).thenReturn(testProduct);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            auctionService.placeBid(1, 2, new BigDecimal("200.00"));
        });

        assertEquals("拍卖已结束", exception.getMessage());
    }

    @Test
    @DisplayName("竞拍出价 - 出价低于起拍价")
    void testPlaceBid_BelowStartPrice() {
        when(productMapper.selectById(1)).thenReturn(testProduct);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            auctionService.placeBid(1, 2, new BigDecimal("50.00"));
        });

        assertEquals("出价不能低于起拍价", exception.getMessage());
    }

    @Test
    @DisplayName("竞拍出价 - 出价低于当前最高价")
    void testPlaceBid_BelowCurrentHighest() {
        when(productMapper.selectById(1)).thenReturn(testProduct);
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testBid);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            auctionService.placeBid(1, 2, new BigDecimal("155.00"));
        });

        assertTrue(exception.getMessage().contains("出价必须高于当前最高价"));
    }

    @Test
    @DisplayName("获取竞拍记录")
    void testGetAuctionBids() {
        List<AuctionBid> bids = Arrays.asList(testBid);
        when(auctionBidMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(bids);

        List<AuctionBid> result = auctionService.getAuctionBids(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取最高出价 - 有出价")
    void testGetHighestBid_WithBid() {
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testBid);

        AuctionBid result = auctionService.getHighestBid(1);

        assertNotNull(result);
        assertEquals(new BigDecimal("150.00"), result.getBidAmount());
    }

    @Test
    @DisplayName("获取最高出价 - 无出价")
    void testGetHighestBid_NoBid() {
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);

        AuctionBid result = auctionService.getHighestBid(1);

        assertNull(result);
    }

    @Test
    @DisplayName("获取用户竞拍记录")
    void testGetUserBids() {
        List<AuctionBid> bids = Arrays.asList(testBid);
        when(auctionBidMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(bids);

        List<AuctionBid> result = auctionService.getUserBids(1);

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("结束拍卖 - 有赢家")
    void testEndAuction_WithWinner() {
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testBid);
        when(auctionBidMapper.updateById(any(AuctionBid.class))).thenReturn(1);
        when(productMapper.selectById(1)).thenReturn(testProduct);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);

        AuctionBid result = auctionService.endAuction(1);

        assertNotNull(result);
        assertTrue(result.getIsWinner());
        assertEquals("sold", testProduct.getStatus());
    }

    @Test
    @DisplayName("结束拍卖 - 无出价")
    void testEndAuction_NoBid() {
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);
        when(productMapper.selectById(1)).thenReturn(testProduct);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);

        AuctionBid result = auctionService.endAuction(1);

        assertNull(result);
        assertEquals("enabled", testProduct.getStatus());
    }

    @Test
    @DisplayName("处理过期拍卖 - 有过期订单")
    void testProcessExpiredAuctions_Expired() {
        AuctionBid winningBid = new AuctionBid();
        winningBid.setId(1L);
        winningBid.setProductId(1);
        winningBid.setIsWinner(true);
        winningBid.setStatus("active");
        winningBid.setPaymentDeadline(LocalDateTime.now().minusHours(1));

        when(auctionBidMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(winningBid));
        when(auctionBidMapper.updateById(any(AuctionBid.class))).thenReturn(1);
        when(productMapper.selectById(1)).thenReturn(testProduct);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);

        int result = auctionService.processExpiredAuctions();

        assertEquals(1, result);
        assertEquals("expired", winningBid.getStatus());
        assertFalse(winningBid.getIsWinner());
    }

    @Test
    @DisplayName("处理过期拍卖 - 无过期订单")
    void testProcessExpiredAuctions_NotExpired() {
        AuctionBid winningBid = new AuctionBid();
        winningBid.setId(1L);
        winningBid.setIsWinner(true);
        winningBid.setStatus("active");
        winningBid.setPaymentDeadline(LocalDateTime.now().plusHours(1));

        when(auctionBidMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(winningBid));

        int result = auctionService.processExpiredAuctions();

        assertEquals(0, result);
    }

    @Test
    @DisplayName("获取即将结束的拍卖")
    void testGetEndingSoonAuctions() {
        Product auctionProduct = new Product();
        auctionProduct.setId(1);
        auctionProduct.setTradeMode("auction");
        auctionProduct.setStatus("enabled");
        auctionProduct.setAuctionConfig("{\"startPrice\":100,\"increment\":10,\"endTime\":\"2026-04-26T12:00:00\"}");

        when(productMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(auctionProduct));
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testBid);

        List<Map<String, Object>> result = auctionService.getEndingSoonAuctions(60);

        assertNotNull(result);
    }

    @Test
    @DisplayName("获取正在进行的拍卖")
    void testGetActiveAuctions() {
        Product auctionProduct = new Product();
        auctionProduct.setId(1);
        auctionProduct.setTradeMode("auction");
        auctionProduct.setStatus("enabled");
        auctionProduct.setAuctionConfig("{\"startPrice\":100,\"increment\":10,\"endTime\":\"2026-12-31T23:59:59\"}");

        when(productMapper.selectList(any(LambdaQueryWrapper.class)))
            .thenReturn(Arrays.asList(auctionProduct));

        List<Product> result = auctionService.getActiveAuctions();

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("取消拍卖 - 成功")
    void testCancelAuction_Success() {
        when(productMapper.selectById(1)).thenReturn(testProduct);
        when(productMapper.updateById(any(Product.class))).thenReturn(1);
        when(auctionBidMapper.selectList(any(LambdaQueryWrapper.class))).thenReturn(List.of());

        boolean result = auctionService.cancelAuction(1);

        assertTrue(result);
        assertEquals("disabled", testProduct.getStatus());
    }

    @Test
    @DisplayName("取消拍卖 - 商品不存在")
    void testCancelAuction_ProductNotFound() {
        when(productMapper.selectById(1)).thenReturn(null);

        boolean result = auctionService.cancelAuction(1);

        assertFalse(result);
    }

    @Test
    @DisplayName("取消拍卖 - 不是拍卖商品")
    void testCancelAuction_NotAuction() {
        testProduct.setTradeMode("fixed");
        when(productMapper.selectById(1)).thenReturn(testProduct);

        boolean result = auctionService.cancelAuction(1);

        assertFalse(result);
    }

    @Test
    @DisplayName("确认拍卖成交 - 成功")
    void testConfirmAuctionWin_Success() {
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testBid);
        when(productMapper.selectById(1)).thenReturn(testProduct);
        when(productOrderService.create(any(ProductOrder.class))).thenReturn(new ProductOrder());
        when(auctionBidMapper.updateById(any(AuctionBid.class))).thenReturn(1);

        Integer orderId = auctionService.confirmAuctionWin(1);

        assertNotNull(orderId);
        assertTrue(testBid.getIsWinner());
        assertNotNull(testBid.getPaymentDeadline());
    }

    @Test
    @DisplayName("确认拍卖成交 - 无出价")
    void testConfirmAuctionWin_NoBid() {
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            auctionService.confirmAuctionWin(1);
        });

        assertEquals("暂无出价记录", exception.getMessage());
    }

    @Test
    @DisplayName("确认拍卖成交 - 商品不存在")
    void testConfirmAuctionWin_ProductNotFound() {
        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class))).thenReturn(testBid);
        when(productMapper.selectById(1)).thenReturn(null);

        BusinessException exception = assertThrows(BusinessException.class, () -> {
            auctionService.confirmAuctionWin(1);
        });

        assertEquals("商品不存在", exception.getMessage());
    }

    @Test
    @DisplayName("综合测试 - 多次出价")
    void testMultipleBids() {
        when(productMapper.selectById(1)).thenReturn(testProduct);

        AuctionBid bid1 = auctionService.placeBid(1, 1, new BigDecimal("110.00"));
        assertNotNull(bid1);

        AuctionBid bid2 = auctionService.placeBid(1, 2, new BigDecimal("120.00"));
        assertNotNull(bid2);
        assertTrue(bid2.getIsHighest());

        verify(auctionBidMapper, times(2)).insert(any(AuctionBid.class));
    }

    @Test
    @DisplayName("综合测试 - 拍卖完整流程")
    void testAuctionFullProcess() {
        when(productMapper.selectById(1)).thenReturn(testProduct);

        AuctionBid bid1 = auctionService.placeBid(1, 1, new BigDecimal("110.00"));
        assertNotNull(bid1);

        when(auctionBidMapper.selectOne(any(LambdaQueryWrapper.class)))
            .thenReturn(bid1);

        AuctionBid highestBid = auctionService.getHighestBid(1);
        assertNotNull(highestBid);
        assertEquals(new BigDecimal("110.00"), highestBid.getBidAmount());
    }
}
