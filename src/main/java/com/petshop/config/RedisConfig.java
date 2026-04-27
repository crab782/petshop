package com.petshop.config;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStreamConsumerInfo;
import org.springframework.data.redis.connection.StreamConsumer;
import org.springframework.data.redis.connection.StreamOffset;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.stream.StreamReceiver;
import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

/**
 * Redis 配置类
 * 功能：配置 RedisTemplate、CacheManager、连接池
 */
@Configuration
@EnableCaching
public class RedisConfig {

    @Value("${spring.redis.streams.order-stream:bi:stream:orders}")
    private String orderStreamKey;
    
    @Value("${spring.redis.streams.payment-stream:bi:stream:payments}")
    private String paymentStreamKey;
    
    @Value("${spring.redis.streams.alert-stream:bi:stream:alerts}")
    private String alertStreamKey;
    
    @Value("${spring.redis.cache.realtime-metrics:60}")
    private int realtimeMetricsTtl;
    
    @Value("${spring.redis.cache.region-heatmap:300}")
    private int regionHeatmapTtl;
    
    @Value("${spring.redis.cache.merchant-weight:600}")
    private int merchantWeightTtl;
    
    @Value("${spring.redis.cache.alert-rules:1800}")
    private int alertRulesTtl;

    /**
     * 配置 RedisTemplate
     * 使用 String 序列化 key，Jackson 序列化 value
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);

        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        objectMapper.activateDefaultTyping(
            LaissezFaireSubTypeValidator.instance,
            ObjectMapper.DefaultTyping.NON_FINAL
        );
        objectMapper.registerModule(new JavaTimeModule());

        Jackson2JsonRedisSerializer<Object> jsonSerializer = new Jackson2JsonRedisSerializer<>(objectMapper, Object.class);
        StringRedisSerializer stringSerializer = new StringRedisSerializer();

        template.setKeySerializer(stringSerializer);
        template.setHashKeySerializer(stringSerializer);
        template.setValueSerializer(jsonSerializer);
        template.setHashValueSerializer(jsonSerializer);

        template.afterPropertiesSet();
        return template;
    }

    /**
     * 配置 CacheManager
     * 支持不同的缓存策略和过期时间
     */
    @Bean
    public CacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration defaultConfig = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofHours(1))
                .serializeKeysWith(RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(createJsonSerializer()))
                .disableCachingNullValues();

        Map<String, RedisCacheConfiguration> cacheConfigMap = new HashMap<>();
        
        cacheConfigMap.put("approval", defaultConfig.entryTtl(Duration.ofMinutes(30)));
        cacheConfigMap.put("meetingRoom", defaultConfig.entryTtl(Duration.ofHours(2)));
        cacheConfigMap.put("materialCategory", defaultConfig.entryTtl(Duration.ofHours(24)));
        cacheConfigMap.put("userInfo", defaultConfig.entryTtl(Duration.ofMinutes(60)));
        cacheConfigMap.put("stats", defaultConfig.entryTtl(Duration.ofMinutes(10)));
        cacheConfigMap.put("merchant", defaultConfig.entryTtl(Duration.ofHours(1)));
        cacheConfigMap.put("product", defaultConfig.entryTtl(Duration.ofMinutes(30)));
        cacheConfigMap.put("service", defaultConfig.entryTtl(Duration.ofMinutes(30)));
        
        cacheConfigMap.put("bi-overview", defaultConfig.entryTtl(Duration.ofMinutes(5)));
        cacheConfigMap.put("bi-trends", defaultConfig.entryTtl(Duration.ofMinutes(10)));
        cacheConfigMap.put("bi-rankings", defaultConfig.entryTtl(Duration.ofMinutes(15)));
        cacheConfigMap.put("bi-alerts", defaultConfig.entryTtl(Duration.ofMinutes(3)));
        cacheConfigMap.put("bi-realtime", defaultConfig.entryTtl(Duration.ofSeconds(realtimeMetricsTtl)));
        cacheConfigMap.put("bi-region-heatmap", defaultConfig.entryTtl(Duration.ofSeconds(regionHeatmapTtl)));
        cacheConfigMap.put("bi-merchant-weight", defaultConfig.entryTtl(Duration.ofSeconds(merchantWeightTtl)));
        cacheConfigMap.put("bi-alert-rules", defaultConfig.entryTtl(Duration.ofSeconds(alertRulesTtl)));

        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(defaultConfig)
                .withInitialCacheConfig(cacheConfigMap)
                .transactionAware()
                .build();
    }

    /**
     * 创建 JSON 序列化器
     */
    private Jackson2JsonRedisSerializer<Object> createJsonSerializer() {
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        objectMapper.activateDefaultTyping(
            LaissezFaireSubTypeValidator.instance,
            ObjectMapper.DefaultTyping.NON_FINAL
        );
        objectMapper.registerModule(new JavaTimeModule());
        
        return new Jackson2JsonRedisSerializer<>(objectMapper, Object.class);
    }

    /**
     * 配置 Redis 连接工厂（使用 Lettuce 连接池）
     */
    @Bean
    public RedisConnectionFactory redisConnectionFactory() {
        return new LettuceConnectionFactory();
    }
    
    /**
     * 配置 StreamReceiver
     * 用于接收 Redis Stream 消息
     */
    @Bean
    public StreamReceiver streamReceiver(RedisConnectionFactory connectionFactory) {
        return StreamReceiver.create(connectionFactory);
    }
    
    /**
     * 配置订单 Stream 消费者
     * 用于消费订单实时数据
     */
    @Bean
    public StreamConsumer orderStreamConsumer(RedisConnectionFactory connectionFactory) {
        return StreamConsumer.from(connectionFactory)
                .consumerName("order-consumer")
                .consumerGroup("order-group")
                .offset(StreamOffset.create(getOrderStreamKey(), StreamOffset.Position.BEGINNING))
                .build();
    }
    
    /**
     * 配置支付 Stream 消费者
     * 用于消费支付实时数据
     */
    @Bean
    public StreamConsumer paymentStreamConsumer(RedisConnectionFactory connectionFactory) {
        return StreamConsumer.from(connectionFactory)
                .consumerName("payment-consumer")
                .consumerGroup("payment-group")
                .offset(StreamOffset.create(getPaymentStreamKey(), StreamOffset.Position.BEGINNING))
                .build();
    }
    
    /**
     * 配置告警 Stream 消费者
     * 用于消费告警实时数据
     */
    @Bean
    public StreamConsumer alertStreamConsumer(RedisConnectionFactory connectionFactory) {
        return StreamConsumer.from(connectionFactory)
                .consumerName("alert-consumer")
                .consumerGroup("alert-group")
                .offset(StreamOffset.create(getAlertStreamKey(), StreamOffset.Position.BEGINNING))
                .build();
    }
    
    /**
     * 获取订单 Stream Key
     */
    public String getOrderStreamKey() {
        return orderStreamKey;
    }
    
    /**
     * 获取支付 Stream Key
     */
    public String getPaymentStreamKey() {
        return paymentStreamKey;
    }
    
    /**
     * 获取告警 Stream Key
     */
    public String getAlertStreamKey() {
        return alertStreamKey;
    }
}
