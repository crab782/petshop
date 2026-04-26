package com.petshop.performance;

import com.petshop.service.OaApprovalService;
import com.petshop.service.OaMeetingRoomService;
import com.petshop.service.OaMaterialCategoryService;
import lombok.extern.slf4j.Slf4j;
import org.openjdk.jmh.annotations.*;
import org.openjdk.jmh.infra.Blackhole;
import org.openjdk.jmh.runner.Runner;
import org.openjdk.jmh.runner.RunnerException;
import org.openjdk.jmh.runner.options.Options;
import org.openjdk.jmh.runner.options.OptionsBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.concurrent.TimeUnit;

/**
 * Redis 缓存性能测试
 * 使用 JMH 进行基准测试
 */
@Slf4j
@SpringBootTest
@State(Scope.Benchmark)
@Fork(1)
@Warmup(iterations = 2, time = 5)
@Measurement(iterations = 3, time = 10)
@BenchmarkMode(Mode.Throughput)
@OutputTimeUnit(TimeUnit.MILLISECONDS)
public class CachePerformanceTest {

    @Autowired
    private OaApprovalService approvalService;

    @Autowired
    private OaMeetingRoomService meetingRoomService;

    @Autowired
    private OaMaterialCategoryService materialCategoryService;

    /**
     * 测试审批详情查询（带缓存）
     */
    @Benchmark
    public void testApprovalWithCache(Blackhole bh) {
        try {
            Object result = approvalService.getApprovalDetail(1L, 1L);
            bh.consume(result);
        } catch (Exception e) {
            bh.consume(e.getMessage());
        }
    }

    /**
     * 测试会议室查询（带缓存）
     */
    @Benchmark
    public void testMeetingRoomWithCache(Blackhole bh) {
        try {
            Object result = meetingRoomService.getAvailableMeetingRooms();
            bh.consume(result);
        } catch (Exception e) {
            bh.consume(e.getMessage());
        }
    }

    /**
     * 测试分类树查询（带缓存）
     */
    @Benchmark
    public void testCategoryTreeWithCache(Blackhole bh) {
        try {
            Object result = materialCategoryService.getActiveCategoryTree();
            bh.consume(result);
        } catch (Exception e) {
            bh.consume(e.getMessage());
        }
    }

    /**
     * 运行性能测试
     */
    public static void main(String[] args) throws RunnerException {
        Options opt = new OptionsBuilder()
                .include(CachePerformanceTest.class.getSimpleName())
                .forks(1)
                .warmupIterations(2)
                .measurementIterations(3)
                .build();

        new Runner(opt).run();
    }
}
