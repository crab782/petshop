package com.petshop.service.impl;

import com.petshop.service.LockService;

import java.util.function.Supplier;

import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

@Primary
@Service
public class LockServiceImpl implements LockService {

    @Override
    public boolean tryLock(String lockKey, long timeoutSeconds) {
        return false;
    }

    @Override
    public void unlock(String lockKey) {
        // TODO: implement
    }

    @Override
    public boolean isLocked(String lockKey) {
        return false;
    }

    @Override
    public <T> T executeWithLock(String lockKey, long timeoutSeconds, Supplier<T> task) {
        return null;
    }

    @Override
    public void executeWithLock(String lockKey, long timeoutSeconds, Runnable task) {
        // TODO: implement
    }
}
