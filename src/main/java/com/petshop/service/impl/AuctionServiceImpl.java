package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.AuctionBid;
import com.petshop.entity.Product;
import com.petshop.entity.ProductOrder;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.AuctionBidMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.AuctionService;
import com.petshop.service.ProductOrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AuctionServiceImpl implements AuctionService {

    @Resource
    private AuctionBidMapper auctionBidMapper;

    @Resource
    private ProductMapper productMapper;

    @Resource
    private ProductOrderService productOrderService;

    @Override
    @Transactional
    public AuctionBid placeBid(Integer productId, Integer userId, BigDecimal amount) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            throw new BusinessException("商品不存在");
        }

        if (!"auction".equals(product.getTradeMode())) {
            throw new BusinessException("该商品不是拍卖商品");
        }

        Map<String, Object> auctionConfig = parseAuctionConfig(product.getAuctionConfig());
        LocalDateTime auctionEndTime = (LocalDateTime) auctionConfig.get("endTime");
        
        if (LocalDateTime.now().isAfter(auctionEndTime)) {
            throw new BusinessException("拍卖已结束");
        }

        BigDecimal startPrice = (BigDecimal) auctionConfig.get("startPrice");
        BigDecimal increment = (BigDecimal) auctionConfig.get("increment");

        if (amount.compareTo(startPrice) < 0) {
            throw new BusinessException("出价不能低于起拍价");
        }

        AuctionBid highestBid = getHighestBid(productId);
        if (highestBid != null) {
            BigDecimal minBid = highestBid.getBidAmount().add(increment);
            if (amount.compareTo(minBid) < 0) {
                throw new BusinessException("出价必须高于当前最高价至少" + increment);
            }
        }

        if (highestBid != null) {
            highestBid.setIsHighest(false);
            auctionBidMapper.updateById(highestBid);
        }

        AuctionBid newBid = new AuctionBid();
        newBid.setProductId(productId);
        newBid.setUserId(userId);
        newBid.setBidAmount(amount);
        newBid.setIsHighest(true);
        newBid.setStatus("active");
        newBid.setIsWinner(false);
        
        auctionBidMapper.insert(newBid);

        return newBid;
    }

    @Override
    public List<AuctionBid> getAuctionBids(Integer productId) {
        return auctionBidMapper.selectList(
            new LambdaQueryWrapper<AuctionBid>()
                .eq(AuctionBid::getProductId, productId)
                .orderByDesc(AuctionBid::getBidAmount)
        );
    }

    @Override
    public AuctionBid getHighestBid(Integer productId) {
        return auctionBidMapper.selectOne(
            new LambdaQueryWrapper<AuctionBid>()
                .eq(AuctionBid::getProductId, productId)
                .eq(AuctionBid::getIsHighest, true)
                .eq(AuctionBid::getStatus, "active")
        );
    }

    @Override
    public List<AuctionBid> getUserBids(Integer userId) {
        return auctionBidMapper.selectList(
            new LambdaQueryWrapper<AuctionBid>()
                .eq(AuctionBid::getUserId, userId)
                .orderByDesc(AuctionBid::getCreatedAt)
        );
    }

    @Override
    @Transactional
    public AuctionBid endAuction(Integer productId) {
        AuctionBid highestBid = getHighestBid(productId);
        
        if (highestBid != null) {
            highestBid.setIsWinner(true);
            auctionBidMapper.updateById(highestBid);

            Product product = productMapper.selectById(productId);
            if (product != null) {
                product.setStatus("sold");
                productMapper.updateById(product);
            }
        } else {
            Product product = productMapper.selectById(productId);
            if (product != null) {
                product.setStatus("enabled");
                productMapper.updateById(product);
            }
        }

        return highestBid;
    }

    @Override
    @Transactional
    public int processExpiredAuctions() {
        List<AuctionBid> winningBids = auctionBidMapper.selectList(
            new LambdaQueryWrapper<AuctionBid>()
                .eq(AuctionBid::getIsWinner, true)
                .eq(AuctionBid::getStatus, "active")
                .isNotNull(AuctionBid::getPaymentDeadline)
        );

        int count = 0;
        LocalDateTime now = LocalDateTime.now();

        for (AuctionBid bid : winningBids) {
            if (now.isAfter(bid.getPaymentDeadline())) {
                bid.setStatus("expired");
                bid.setIsWinner(false);
                auctionBidMapper.updateById(bid);

                Product product = productMapper.selectById(bid.getProductId());
                if (product != null) {
                    product.setStatus("enabled");
                    productMapper.updateById(product);
                }

                count++;
            }
        }

        return count;
    }

    @Override
    public List<Map<String, Object>> getEndingSoonAuctions(int minutes) {
        List<Product> auctionProducts = productMapper.selectList(
            new LambdaQueryWrapper<Product>()
                .eq(Product::getTradeMode, "auction")
                .eq(Product::getStatus, "enabled")
        );

        List<Map<String, Object>> result = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime threshold = now.plusMinutes(minutes);

        for (Product product : auctionProducts) {
            Map<String, Object> auctionConfig = parseAuctionConfig(product.getAuctionConfig());
            LocalDateTime endTime = (LocalDateTime) auctionConfig.get("endTime");

            if (endTime != null && endTime.isAfter(now) && endTime.isBefore(threshold)) {
                Map<String, Object> item = new HashMap<>();
                item.put("product", product);
                item.put("endTime", endTime);
                item.put("highestBid", getHighestBid(product.getId()));
                item.put("timeRemaining", endTime.toLocalTime().toSecondOfDay() - now.toLocalTime().toSecondOfDay());
                result.add(item);
            }
        }

        return result;
    }

    @Override
    public List<Product> getActiveAuctions() {
        List<Product> auctionProducts = productMapper.selectList(
            new LambdaQueryWrapper<Product>()
                .eq(Product::getTradeMode, "auction")
                .eq(Product::getStatus, "enabled")
        );

        LocalDateTime now = LocalDateTime.now();
        List<Product> activeAuctions = new ArrayList<>();

        for (Product product : auctionProducts) {
            Map<String, Object> auctionConfig = parseAuctionConfig(product.getAuctionConfig());
            LocalDateTime endTime = (LocalDateTime) auctionConfig.get("endTime");

            if (endTime != null && endTime.isAfter(now)) {
                activeAuctions.add(product);
            }
        }

        return activeAuctions;
    }

    @Override
    @Transactional
    public boolean cancelAuction(Integer productId) {
        Product product = productMapper.selectById(productId);
        if (product == null || !"auction".equals(product.getTradeMode())) {
            return false;
        }

        product.setStatus("disabled");
        productMapper.updateById(product);

        List<AuctionBid> bids = auctionBidMapper.selectList(
            new LambdaQueryWrapper<AuctionBid>()
                .eq(AuctionBid::getProductId, productId)
                .eq(AuctionBid::getStatus, "active")
        );

        for (AuctionBid bid : bids) {
            bid.setStatus("cancelled");
            auctionBidMapper.updateById(bid);
        }

        return true;
    }

    @Override
    @Transactional
    public Integer confirmAuctionWin(Integer productId) {
        AuctionBid winningBid = getHighestBid(productId);
        if (winningBid == null) {
            throw new BusinessException("暂无出价记录");
        }

        Product product = productMapper.selectById(productId);
        if (product == null) {
            throw new BusinessException("商品不存在");
        }

        ProductOrder order = new ProductOrder();
        order.setUserId(winningBid.getUserId());
        order.setMerchantId(product.getMerchantId());
        order.setTotalPrice(winningBid.getBidAmount());
        order.setStatus("paid");
        order.setShippingAddress("拍卖商品，待协商");
        
        productOrderService.create(order);

        winningBid.setOrderId(order.getId());
        winningBid.setNotificationSent(true);
        winningBid.setPaymentDeadline(LocalDateTime.now().plusHours(24));
        auctionBidMapper.updateById(winningBid);

        return order.getId();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseAuctionConfig(String configJson) {
        if (configJson == null || configJson.trim().isEmpty()) {
            Map<String, Object> defaultConfig = new HashMap<>();
            defaultConfig.put("startPrice", BigDecimal.ZERO);
            defaultConfig.put("increment", BigDecimal.valueOf(10));
            defaultConfig.put("endTime", LocalDateTime.now().plusDays(7));
            return defaultConfig;
        }

        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return mapper.readValue(configJson, Map.class);
        } catch (Exception e) {
            Map<String, Object> defaultConfig = new HashMap<>();
            defaultConfig.put("startPrice", BigDecimal.ZERO);
            defaultConfig.put("increment", BigDecimal.valueOf(10));
            defaultConfig.put("endTime", LocalDateTime.now().plusDays(7));
            return defaultConfig;
        }
    }
}
