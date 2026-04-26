package com.petshop.orderhub.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.orderhub.entity.EscrowAccount;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;

@Mapper
public interface EscrowAccountMapper extends BaseMapper<EscrowAccount> {

    /**
     * 更新账户余额
     *
     * @param accountId 账户 ID
     * @param amount 金额
     * @param operation 操作类型 (ADD/SUBTRACT)
     * @return 更新结果
     */
    int updateBalance(@Param("accountId") Integer accountId, 
                     @Param("amount") BigDecimal amount, 
                     @Param("operation") String operation);

    /**
     * 更新冻结余额
     *
     * @param accountId 账户 ID
     * @param amount 金额
     * @param operation 操作类型 (FREEZE/UNFREEZE)
     * @return 更新结果
     */
    int updateFrozenBalance(@Param("accountId") Integer accountId, 
                           @Param("amount") BigDecimal amount, 
                           @Param("operation") String operation);

    /**
     * 根据用户 ID 获取账户
     *
     * @param userId 用户 ID
     * @return 托管账户
     */
    EscrowAccount selectByUserId(@Param("userId") Integer userId);

    /**
     * 根据商家 ID 获取账户
     *
     * @param merchantId 商家 ID
     * @return 托管账户
     */
    EscrowAccount selectByMerchantId(@Param("merchantId") Integer merchantId);
}
