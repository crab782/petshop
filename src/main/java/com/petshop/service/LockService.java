package com.petshop.service;

import java.util.function.Supplier;

public interface LockService {

    boolean tryLock(String lockKey, long timeoutSeconds);

    void unlock(String lockKey);

    boolean isLocked(String lockKey);

    <T> T executeWithLock(String lockKey, long timeoutSeconds, Supplier<T> task);

    void executeWithLock(String lockKey, long timeoutSeconds, Runnable task);
}
