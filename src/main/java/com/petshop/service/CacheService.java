package com.petshop.service;

import java.util.Optional;
import java.util.function.Supplier;

public interface CacheService {

    <T> void put(String key, T value);

    <T> void put(String key, T value, long expireAfterWriteMinutes);

    <T> Optional<T> get(String key, Class<T> type);

    <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier);

    <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier, long expireAfterWriteMinutes);

    void evict(String key);

    void clear();

    boolean containsKey(String key);

    long size();

    CacheStats getStats();

    long increment(String key);

    long increment(String key, long delta);

    long decrement(String key);

    long decrement(String key, long delta);

    record CacheStats(long hitCount, long missCount, long loadSuccessCount, long loadFailureCount,
                      double hitRate, long evictionCount, long size) {
    }
}
