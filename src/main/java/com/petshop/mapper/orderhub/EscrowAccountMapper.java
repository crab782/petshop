package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.EscrowAccount;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Mapper
public interface EscrowAccountMapper extends BaseMapper<EscrowAccount> {

    /**
     * 根据用户 ID 和类型查询账户
     *
     * @param userId 用户 ID
     * @param userType 用户类型
     * @return 账户信息
     */
    EscrowAccount selectByUserIdAndType(
            @Param("userId") Integer userId,
            @Param("userType") String userType);

    /**
     * 根据账号查询账户
     *
     * @param accountNo 账号
     * @return 账户信息
     */
    EscrowAccount selectByAccountNo(@Param("accountNo") String accountNo);

    /**
     * 查询用户的账户列表
     *
     * @param userId 用户 ID
     * @return 账户列表
     */
    List<EscrowAccount> selectByUserId(@Param("userId") Integer userId);

    /**
     * 更新账户余额
     *
     * @param id 账户 ID
     * @param balance 新余额
     * @return 影响行数
     */
    int updateBalance(@Param("id") Integer id, @Param("balance") BigDecimal balance);

    /**
     * 增加余额
     *
     * @param id 账户 ID
     * @param amount 增加金额
     * @return 影响行数
     */
    int increaseBalance(@Param("id") Integer id, @Param("amount") BigDecimal amount);

    /**
     * 减少余额
     *
     * @param id 账户 ID
     * @param amount 减少金额
     * @return 影响行数
     */
    int decreaseBalance(@Param("id") Integer id, @Param("amount") BigDecimal amount);

    /**
     * 冻结金额
     *
     * @param id 账户 ID
     * @param amount 冻结金额
     * @return 影响行数
     */
    int freezeAmount(@Param("id") Integer id, @Param("amount") BigDecimal amount);

    /**
     * 解冻金额
     *
     * @param id 账户 ID
     * @param amount 解冻金额
     * @return 影响行数
     */
    int unfreezeAmount(@Param("id") Integer id, @Param("amount") BigDecimal amount);

    /**
     * 统计用户总资产
     *
     * @param userId 用户 ID
     * @return 资产统计信息
     */
    Map<String, Object> statisticsUserAssets(@Param("userId") Integer userId);

    /**
     * 查询账户状态
     *
     * @param id 账户 ID
     * @return 账户状态
     */
    String selectAccountStatus(@Param("id") Integer id);

    /**
     * 更新账户状态
     *
     * @param id 账户 ID
     * @param status 新状态
     * @return 影响行数
     */
    int updateAccountStatus(@Param("id") Integer id, @Param("status") String status);

    /**
     * 查询活跃账户列表
     *
     * @param userType 用户类型
     * @param limit 返回数量
     * @return 活跃账户列表
     */
    List<EscrowAccount> selectActiveAccounts(
            @Param("userType") String userType,
            @Param("limit") Integer limit);

    /**
     * 统计账户总数
     *
     * @param userType 用户类型
     * @return 账户总数
     */
    Long countAccounts(@Param("userType") String userType);

    /**
     * 统计总余额
     *
     * @param userType 用户类型
     * @return 总余额
     */
    BigDecimal sumBalance(@Param("userType") String userType);

    /**
     * 查询待结算账户列表
     *
     * @param minAmount 最小金额
     * @return 待结算账户列表
     */
    List<EscrowAccount> selectPendingSettlementAccounts(@Param("minAmount") BigDecimal minAmount);

    /**
     * 更新最后交易时间
     *
     * @param id 账户 ID
     * @return 影响行数
     */
    int updateLastTransactionTime(@Param("id") Integer id);

    /**
     * 查询账户交易统计
     *
     * @param userId 用户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易统计信息
     */
    Map<String, Object> statisticsAccountTransactions(
            @Param("userId") Integer userId,
            @Param("startTime") String startTime,
            @Param("endTime") String endTime);

    /**
     * 批量创建账户
     *
     * @param accounts 账户列表
     * @return 影响行数
     */
    int batchInsert(@Param("accounts") List<EscrowAccount> accounts);
}
