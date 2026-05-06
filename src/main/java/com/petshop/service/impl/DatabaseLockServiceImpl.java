package com.petshop.service.impl;

import com.petshop.service.impl.DatabaseLockServiceImpl;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.DistributedLock;
import com.petshop.mapper.DistributedLockMapper;
import com.petshop.service.LockService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.function.Supplier;

@Slf4j
@Service
public class DatabaseLockServiceImpl implements LockService {

    @Resource
    private DistributedLockMapper distributedLockMapper;

    private static final String STATUS_LOCKED = "locked";
    private static final String STATUS_RELEASED = "released";

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean tryLock(String lockKey, long timeoutSeconds) {
        String holderId = generateHolderId();
        return tryLockInternal(lockKey, holderId, timeoutSeconds);
    }

    private boolean tryLockInternal(String lockKey, String holderId, long timeoutSeconds) {
        try {
            releaseExpiredLocks(lockKey);

            DistributedLock existingLock = getActiveLock(lockKey);
            if (existingLock != null) {
                log.debug("Lock already held: lockKey={}, holderId={}", lockKey, existingLock.getHolderId());
                return false;
            }

            DistributedLock lock = new DistributedLock();
            lock.setLockKey(lockKey);
            lock.setLockValue(UUID.randomUUID().toString());
            lock.setHolderId(holderId);
            lock.setStatus(STATUS_LOCKED);
            lock.setAcquiredAt(LocalDateTime.now());
            lock.setExpireAt(LocalDateTime.now().plusSeconds(timeoutSeconds));
            lock.setCreatedAt(LocalDateTime.now());
            lock.setUpdatedAt(LocalDateTime.now());

            distributedLockMapper.insert(lock);
            log.debug("Lock acquired: lockKey={}, holderId={}", lockKey, holderId);
            return true;

        } catch (DuplicateKeyException e) {
            log.debug("Lock acquisition failed due to concurrent access: lockKey={}", lockKey);
            return tryLockInternal(lockKey, holderId, timeoutSeconds);
        } catch (Exception e) {
            log.error("Failed to acquire lock: lockKey={}, error={}", lockKey, e.getMessage());
            return false;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void unlock(String lockKey) {
        String holderId = getCurrentHolderId(lockKey);
        if (holderId != null) {
            int released = distributedLockMapper.releaseLock(lockKey, holderId);
            if (released > 0) {
                log.debug("Lock released: lockKey={}, holderId={}", lockKey, holderId);
            } else {
                log.warn("Lock release failed or lock not held: lockKey={}", lockKey);
            }
        }
    }

    @Override
    public boolean isLocked(String lockKey) {
        DistributedLock lock = getActiveLock(lockKey);
        if (lock == null) {
            return false;
        }
        if (lock.getExpireAt() != null && lock.getExpireAt().isBefore(LocalDateTime.now())) {
            releaseExpiredLocks(lockKey);
            return false;
        }
        return true;
    }

    @Override
    public <T> T executeWithLock(String lockKey, long timeoutSeconds, Supplier<T> task) {
        if (!tryLock(lockKey, timeoutSeconds)) {
            throw new RuntimeException("Failed to acquire lock: " + lockKey);
        }
        try {
            return task.get();
        } finally {
            unlock(lockKey);
        }
    }

    @Override
    public void executeWithLock(String lockKey, long timeoutSeconds, Runnable task) {
        if (!tryLock(lockKey, timeoutSeconds)) {
            throw new RuntimeException("Failed to acquire lock: " + lockKey);
        }
        try {
            task.run();
        } finally {
            unlock(lockKey);
        }
    }

    private DistributedLock getActiveLock(String lockKey) {
        LambdaQueryWrapper<DistributedLock> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DistributedLock::getLockKey, lockKey)
                .eq(DistributedLock::getStatus, STATUS_LOCKED)
                .orderByDesc(DistributedLock::getAcquiredAt)
                .last("LIMIT 1");
        return distributedLockMapper.selectOne(wrapper);
    }

    private void releaseExpiredLocks(String lockKey) {
        distributedLockMapper.releaseExpiredLock(lockKey);
    }

    private String generateHolderId() {
        return Thread.currentThread().getName() + "-" + UUID.randomUUID().toString().substring(0, 8);
    }

    private String getCurrentHolderId(String lockKey) {
        DistributedLock lock = getActiveLock(lockKey);
        return lock != null ? lock.getHolderId() : null;
    }
}
