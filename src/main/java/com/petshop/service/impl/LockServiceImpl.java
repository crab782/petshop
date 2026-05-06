package com.petshop.service.impl;

import com.petshop.service.impl.LockServiceImpl;


import com.petshop.service.LockService;


import org.springframework.stereotype.Service;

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
