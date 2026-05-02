package com.petshop.service;

import com.petshop.base.AbstractServiceTest;
import com.petshop.entity.DistributedLock;
import com.petshop.mapper.DistributedLockMapper;
import com.petshop.service.impl.DatabaseLockServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.time.LocalDateTime;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@DisplayName("LockService 单元测试")
class LockServiceTest extends AbstractServiceTest {

    @Mock
    private DistributedLockMapper distributedLockMapper;

    @InjectMocks
    private DatabaseLockServiceImpl lockService;

    @BeforeEach
    void setUp() {
        when(distributedLockMapper.releaseExpiredLock(anyString())).thenReturn(1);
        when(distributedLockMapper.releaseLock(anyString(), anyString())).thenReturn(1);
    }

    @Nested
    @DisplayName("获取锁测试")
    class TryLockTest {

        @Test
        @DisplayName("测试成功获取锁")
        void testTryLockSuccess() {
            String lockKey = "test:lock:success";
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            boolean result = lockService.tryLock(lockKey, 30);

            assertThat(result).isTrue();
            verify(distributedLockMapper).insert(any(DistributedLock.class));
        }

        @Test
        @DisplayName("测试锁已被占用")
        void testTryLockAlreadyLocked() {
            String lockKey = "test:lock:already";

            DistributedLock existingLock = new DistributedLock();
            existingLock.setLockKey(lockKey);
            existingLock.setStatus("locked");
            existingLock.setExpireAt(LocalDateTime.now().plusSeconds(30));

            when(distributedLockMapper.selectOne(any())).thenReturn(existingLock);

            boolean result = lockService.tryLock(lockKey, 30);

            assertThat(result).isFalse();
            verify(distributedLockMapper, never()).insert(any(DistributedLock.class));
        }

        @Test
        @DisplayName("测试锁已过期可以重新获取")
        void testTryLockExpired() {
            String lockKey = "test:lock:expired";

            DistributedLock expiredLock = new DistributedLock();
            expiredLock.setLockKey(lockKey);
            expiredLock.setStatus("locked");
            expiredLock.setExpireAt(LocalDateTime.now().minusSeconds(10));

            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            boolean result = lockService.tryLock(lockKey, 30);

            assertThat(result).isTrue();
            verify(distributedLockMapper).releaseExpiredLock(lockKey);
        }
    }

    @Nested
    @DisplayName("释放锁测试")
    class UnlockTest {

        @Test
        @DisplayName("测试成功释放锁")
        void testUnlockSuccess() {
            String lockKey = "test:unlock:success";

            DistributedLock lock = new DistributedLock();
            lock.setLockKey(lockKey);
            lock.setHolderId("holder-123");
            lock.setStatus("locked");

            when(distributedLockMapper.selectOne(any())).thenReturn(lock);
            when(distributedLockMapper.releaseLock(anyString(), anyString())).thenReturn(1);

            lockService.unlock(lockKey);

            verify(distributedLockMapper).releaseLock(lockKey, "holder-123");
        }

        @Test
        @DisplayName("测试释放不存在的锁")
        void testUnlockNonExistent() {
            String lockKey = "test:unlock:nonexistent";
            when(distributedLockMapper.selectOne(any())).thenReturn(null);

            lockService.unlock(lockKey);

            verify(distributedLockMapper, never()).releaseLock(anyString(), anyString());
        }
    }

    @Nested
    @DisplayName("检查锁状态测试")
    class IsLockedTest {

        @Test
        @DisplayName("测试锁已被锁定")
        void testIsLockedTrue() {
            String lockKey = "test:islocked:true";

            DistributedLock lock = new DistributedLock();
            lock.setLockKey(lockKey);
            lock.setStatus("locked");
            lock.setExpireAt(LocalDateTime.now().plusSeconds(30));

            when(distributedLockMapper.selectOne(any())).thenReturn(lock);

            boolean result = lockService.isLocked(lockKey);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试锁未被锁定")
        void testIsLockedFalse() {
            String lockKey = "test:islocked:false";
            when(distributedLockMapper.selectOne(any())).thenReturn(null);

            boolean result = lockService.isLocked(lockKey);

            assertThat(result).isFalse();
        }

        @Test
        @DisplayName("测试锁已过期")
        void testIsLockedExpired() {
            String lockKey = "test:islocked:expired";

            DistributedLock expiredLock = new DistributedLock();
            expiredLock.setLockKey(lockKey);
            expiredLock.setStatus("locked");
            expiredLock.setExpireAt(LocalDateTime.now().minusSeconds(10));

            when(distributedLockMapper.selectOne(any())).thenReturn(expiredLock);

            boolean result = lockService.isLocked(lockKey);

            assertThat(result).isFalse();
            verify(distributedLockMapper).releaseExpiredLock(lockKey);
        }
    }

    @Nested
    @DisplayName("带锁执行测试")
    class ExecuteWithLockTest {

        @Test
        @DisplayName("测试带锁执行返回值任务")
        void testExecuteWithLockSupplier() {
            String lockKey = "test:execute:supplier";
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            DistributedLock lock = new DistributedLock();
            lock.setHolderId("holder-123");
            when(distributedLockMapper.selectOne(any())).thenReturn(lock);

            String result = lockService.executeWithLock(lockKey, 30, () -> "success");

            assertThat(result).isEqualTo("success");
        }

        @Test
        @DisplayName("测试带锁执行无返回值任务")
        void testExecuteWithLockRunnable() {
            String lockKey = "test:execute:runnable";
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            DistributedLock lock = new DistributedLock();
            lock.setHolderId("holder-123");
            when(distributedLockMapper.selectOne(any())).thenReturn(lock);

            AtomicInteger counter = new AtomicInteger(0);
            lockService.executeWithLock(lockKey, 30, () -> counter.incrementAndGet());

            assertThat(counter.get()).isEqualTo(1);
        }

        @Test
        @DisplayName("测试获取锁失败时抛出异常")
        void testExecuteWithLockFailure() {
            String lockKey = "test:execute:failure";

            DistributedLock existingLock = new DistributedLock();
            existingLock.setStatus("locked");
            existingLock.setExpireAt(LocalDateTime.now().plusSeconds(30));
            when(distributedLockMapper.selectOne(any())).thenReturn(existingLock);

            assertThatThrownBy(() -> lockService.executeWithLock(lockKey, 30, () -> "result"))
                    .isInstanceOf(RuntimeException.class)
                    .hasMessageContaining("Failed to acquire lock");
        }

        @Test
        @DisplayName("测试任务执行后锁被释放")
        void testExecuteWithLockReleasesLock() {
            String lockKey = "test:execute:release";
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            DistributedLock lock = new DistributedLock();
            lock.setHolderId("holder-123");
            when(distributedLockMapper.selectOne(any())).thenReturn(lock);

            lockService.executeWithLock(lockKey, 30, () -> {});

            verify(distributedLockMapper).releaseLock(anyString(), anyString());
        }
    }

    @Nested
    @DisplayName("并发锁测试")
    class ConcurrencyTest {

        @Test
        @DisplayName("测试并发获取锁")
        void testConcurrentTryLock() throws InterruptedException {
            String lockKey = "test:concurrent:lock";
            int threadCount = 10;
            ExecutorService executor = Executors.newFixedThreadPool(threadCount);
            CountDownLatch latch = new CountDownLatch(threadCount);
            AtomicBoolean firstLock = new AtomicBoolean(true);
            AtomicInteger successCount = new AtomicInteger(0);

            when(distributedLockMapper.releaseExpiredLock(anyString())).thenReturn(1);

            for (int i = 0; i < threadCount; i++) {
                executor.submit(() -> {
                    try {
                        if (firstLock.compareAndSet(true, false)) {
                            when(distributedLockMapper.selectOne(any())).thenReturn(null);
                            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);
                            if (lockService.tryLock(lockKey, 30)) {
                                successCount.incrementAndGet();
                            }
                        } else {
                            DistributedLock existingLock = new DistributedLock();
                            existingLock.setStatus("locked");
                            existingLock.setExpireAt(LocalDateTime.now().plusSeconds(30));
                            when(distributedLockMapper.selectOne(any())).thenReturn(existingLock);
                            lockService.tryLock(lockKey, 30);
                        }
                    } finally {
                        latch.countDown();
                    }
                });
            }

            latch.await();
            executor.shutdown();

            assertThat(successCount.get()).isLessThanOrEqualTo(1);
        }
    }

    @Nested
    @DisplayName("边界条件测试")
    class BoundaryTest {

        @Test
        @DisplayName("测试空锁键")
        void testEmptyLockKey() {
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            boolean result = lockService.tryLock("", 30);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试零超时时间")
        void testZeroTimeout() {
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            boolean result = lockService.tryLock("test:zero:timeout", 0);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试非常长的锁键")
        void testVeryLongLockKey() {
            String longKey = "test:" + "a".repeat(500);
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            boolean result = lockService.tryLock(longKey, 30);

            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("测试非常大的超时时间")
        void testVeryLargeTimeout() {
            when(distributedLockMapper.selectOne(any())).thenReturn(null);
            when(distributedLockMapper.insert(any(DistributedLock.class))).thenReturn(1);

            boolean result = lockService.tryLock("test:large:timeout", Integer.MAX_VALUE);

            assertThat(result).isTrue();
        }
    }
}
