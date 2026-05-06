package com.petshop.service.impl;

import com.petshop.entity.AuctionBid;
import com.petshop.entity.Product;
import com.petshop.service.impl.AuctionServiceImpl;


import com.petshop.service.AuctionService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class AuctionServiceImpl implements AuctionService {

    @Override
    public AuctionBid placeBid(Integer productId, Integer userId, BigDecimal amount) {
        return null;
    }

    @Override
    public List<AuctionBid> getAuctionBids(Integer productId) {
        return List.of();
    }

    @Override
    public AuctionBid getHighestBid(Integer productId) {
        return null;
    }

    @Override
    public List<AuctionBid> getUserBids(Integer userId) {
        return List.of();
    }

    @Override
    public AuctionBid endAuction(Integer productId) {
        return null;
    }

    @Override
    public int processExpiredAuctions() {
        return 0;
    }

    @Override
    public List<Map<String, Object>> getEndingSoonAuctions(int minutes) {
        return List.of();
    }

    @Override
    public List<Product> getActiveAuctions() {
        return List.of();
    }

    @Override
    public boolean cancelAuction(Integer productId) {
        return false;
    }

    @Override
    public Integer confirmAuctionWin(Integer productId) {
        return 0;
    }
}
