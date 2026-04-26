package com.petshop.service;

import com.petshop.entity.AuctionBid;
import com.petshop.entity.Product;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface AuctionService {

    /**
     * 竞拍出价
     * @param productId 商品 ID
     * @param userId 用户 ID
     * @param amount 出价金额
     * @return 出价结果
     */
    AuctionBid placeBid(Integer productId, Integer userId, BigDecimal amount);

    /**
     * 获取商品的竞拍记录
     * @param productId 商品 ID
     * @return 竞拍记录列表
     */
    List<AuctionBid> getAuctionBids(Integer productId);

    /**
     * 获取最高出价
     * @param productId 商品 ID
     * @return 最高出价记录
     */
    AuctionBid getHighestBid(Integer productId);

    /**
     * 获取用户的竞拍记录
     * @param userId 用户 ID
     * @return 竞拍记录列表
     */
    List<AuctionBid> getUserBids(Integer userId);

    /**
     * 结束拍卖并确定赢家
     * @param productId 商品 ID
     * @return 赢家出价记录
     */
    AuctionBid endAuction(Integer productId);

    /**
     * 检查并处理过期未支付的订单
     * @return 处理的订单数量
     */
    int processExpiredAuctions();

    /**
     * 获取即将结束的拍卖
     * @param minutes 分钟数
     * @return 即将结束的拍卖商品列表
     */
    List<Map<String, Object>> getEndingSoonAuctions(int minutes);

    /**
     * 获取正在进行的拍卖
     * @return 拍卖商品列表
     */
    List<Product> getActiveAuctions();

    /**
     * 取消拍卖
     * @param productId 商品 ID
     * @return 是否成功
     */
    boolean cancelAuction(Integer productId);

    /**
     * 确认拍卖成交
     * @param productId 商品 ID
     * @return 订单 ID
     */
    Integer confirmAuctionWin(Integer productId);
}
