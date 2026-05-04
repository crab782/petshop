package com.petshop.config;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisClusterConfiguration;
import org.springframework.data.redis.connection.RedisNode;
import org.springframework.data.redis.connection.RedisPassword;
import org.springframework.data.redis.connection.RedisSentinelConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceClientConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Configuration
@EnableCaching
public class RedisConfig {

    @Value("${spring.data.redis.host:localhost}")
    private String host;

    @Value("${spring.data.redis.port:6379}")
    private int port;

    @Value("${spring.data.redis.password:}")
    private String password;

    @Value("${spring.data.redis.database:0}")
    private int database;

    @Value("${spring.data.redis.timeout:10000}")
    private long timeout;

    @Value("${spring.data.redis.ssl.enabled:false}")
    private boolean sslEnabled;

    @Value("${spring.data.redis.lettuce.pool.max-active:50}")
    private int maxActive;

    @Value("${spring.data.redis.lettuce.pool.max-idle:20}")
    private int maxIdle;

    @Value("${spring.data.redis.lettuce.pool.min-idle:10}")
    private int minIdle;

    @Value("${spring.data.redis.lettuce.pool.max-wait:5000}")
    private long maxWait;

    @Value("${spring.data.redis.cluster.enabled:false}")
    private boolean clusterEnabled;

    @Value("${spring.data.redis.cluster.nodes:}")
    private String clusterNodes;

    @Value("${spring.data.redis.cluster.max-redirects:3}")
    private int maxRedirects;

    @Value("${spring.data.redis.sentinel.enabled:false}")
    private boolean sentinelEnabled;

    @Value("${spring.data.redis.sentinel.master:}")
    private String sentinelMaster;

    @Value("${spring.data.redis.sentinel.nodes:}")
    private String sentinelNodes;

    @Value("${spring.data.redis.sentinel.password:}")
    private String sentinelPassword;

    @Value("${spring.cache.redis.time-to-live:3600000}")
    private long cacheTimeToLive;

    @Value("${spring.cache.redis.cache-null-values:false}")
    private boolean cacheNullValues;

    @Value("${spring.cache.redis.key-prefix:petshop_}")
    private String keyPrefix;

    @Value("${spring.cache.redis.use-key-prefix:true}")
    private boolean useKeyPrefix;

    @Bean
    public LettuceConnectionFactory redisConnectionFactory() {
        log.info("Initializing Redis connection factory...");
        
        LettuceClientConfiguration.LettuceClientConfigurationBuilder clientConfigBuilder = LettuceClientConfiguration.builder()
                .commandTimeout(Duration.ofMillis(timeout));
        
        if (sslEnabled) {
            clientConfigBuilder.useSsl();
            log.info("Redis SSL enabled");
        }

        LettuceClientConfiguration clientConfig = clientConfigBuilder.build();

        if (clusterEnabled && clusterNodes != null && !clusterNodes.isEmpty()) {
            log.info("Configuring Redis cluster mode with nodes: {}", clusterNodes);
            RedisClusterConfiguration clusterConfig = new RedisClusterConfiguration(
                    Arrays.asList(clusterNodes.split(","))
            );
            clusterConfig.setMaxRedirects(maxRedirects);
            if (password != null && !password.isEmpty()) {
                clusterConfig.setPassword(RedisPassword.of(password));
            }
            return new LettuceConnectionFactory(clusterConfig, clientConfig);
        } else if (sentinelEnabled && sentinelMaster != null && !sentinelMaster.isEmpty()) {
            log.info("Configuring Redis sentinel mode with master: {}", sentinelMaster);
            RedisSentinelConfiguration sentinelConfig = new RedisSentinelConfiguration()
                    .master(sentinelMaster);
            
            if (sentinelNodes != null && !sentinelNodes.isEmpty()) {
                List<RedisNode> nodes = Arrays.stream(sentinelNodes.split(","))
                        .map(node -> {
                            String[] parts = node.split(":");
                            return new RedisNode(parts[0].trim(), Integer.parseInt(parts[1].trim()));
                        })
                        .collect(Collectors.toList());
                sentinelConfig.setSentinels(nodes);
            }
            
            if (password != null && !password.isEmpty()) {
                sentinelConfig.setPassword(RedisPassword.of(password));
            }
            
            if (sentinelPassword != null && !sentinelPassword.isEmpty()) {
                sentinelConfig.setSentinelPassword(RedisPassword.of(sentinelPassword));
            }
            
            return new LettuceConnectionFactory(sentinelConfig, clientConfig);
        } else {
            log.info("Configuring Redis standalone mode - Host: {}, Port: {}, Database: {}", host, port, database);
            org.springframework.data.redis.connection.RedisStandaloneConfiguration standaloneConfig = 
                    new org.springframework.data.redis.connection.RedisStandaloneConfiguration(host, port);
            standaloneConfig.setDatabase(database);
            if (password != null && !password.isEmpty()) {
                standaloneConfig.setPassword(RedisPassword.of(password));
            }
            return new LettuceConnectionFactory(standaloneConfig, clientConfig);
        }
    }

    @Bean
    public RedisTemplate<String, Object> redisTemplate(LettuceConnectionFactory connectionFactory) {
        log.info("Creating RedisTemplate...");
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);
        
        Jackson2JsonRedisSerializer<Object> jackson2JsonRedisSerializer = new Jackson2JsonRedisSerializer<>(Object.class);
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        objectMapper.activateDefaultTyping(LaissezFaireSubTypeValidator.instance, ObjectMapper.DefaultTyping.NON_FINAL);
        jackson2JsonRedisSerializer.setObjectMapper(objectMapper);
        
        StringRedisSerializer stringRedisSerializer = new StringRedisSerializer();
        
        template.setKeySerializer(stringRedisSerializer);
        template.setHashKeySerializer(stringRedisSerializer);
        
        template.setValueSerializer(jackson2JsonRedisSerializer);
        template.setHashValueSerializer(jackson2JsonRedisSerializer);
        
        template.afterPropertiesSet();
        return template;
    }

    @Bean
    public CacheManager cacheManager(LettuceConnectionFactory connectionFactory) {
        log.info("Creating Redis CacheManager with TTL: {}ms, Key Prefix: {}", cacheTimeToLive, keyPrefix);
        
        Jackson2JsonRedisSerializer<Object> jackson2JsonRedisSerializer = new Jackson2JsonRedisSerializer<>(Object.class);
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        objectMapper.activateDefaultTyping(LaissezFaireSubTypeValidator.instance, ObjectMapper.DefaultTyping.NON_FINAL);
        jackson2JsonRedisSerializer.setObjectMapper(objectMapper);
        
        RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMillis(cacheTimeToLive))
                .serializeKeysWith(RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(jackson2JsonRedisSerializer))
                .disableCachingNullValues()
                .prefixCacheNameWith(keyPrefix);
        
        if (!cacheNullValues) {
            config = config.disableCachingNullValues();
        }
        
        if (!useKeyPrefix) {
            config = config.disableKeyPrefix();
        }
        
        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(config)
                .transactionAware()
                .build();
    }
}
