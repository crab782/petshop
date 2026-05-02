package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.DistributedLock;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface DistributedLockMapper extends BaseMapper<DistributedLock> {

    @Update("UPDATE distributed_lock SET status = 'released', updated_at = NOW() " +
            "WHERE lock_key = #{lockKey} AND holder_id = #{holderId} AND status = 'locked'")
    int releaseLock(@Param("lockKey") String lockKey, @Param("holderId") String holderId);

    @Update("UPDATE distributed_lock SET status = 'released', updated_at = NOW() " +
            "WHERE lock_key = #{lockKey} AND expire_at < NOW() AND status = 'locked'")
    int releaseExpiredLock(@Param("lockKey") String lockKey);
}
