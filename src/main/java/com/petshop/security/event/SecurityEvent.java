package com.petshop.security.event;

import lombok.Getter;
import org.springframework.context.ApplicationEvent;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Map;

@Getter
public class SecurityEvent extends ApplicationEvent {

    private final String eventType;
    private final String eventLevel;
    private final String sourceIp;
    private final String targetUrl;
    private final Integer userId;
    private final String sessionId;
    private final String description;
    private final Map<String, Object> evidence;
    private final LocalDateTime localDateTime;

    public SecurityEvent(Object source, String eventType, String eventLevel, String sourceIp, 
                         String targetUrl, Integer userId, String sessionId, String description, 
                         Map<String, Object> evidence) {
        super(source);
        this.eventType = eventType;
        this.eventLevel = eventLevel;
        this.sourceIp = sourceIp;
        this.targetUrl = targetUrl;
        this.userId = userId;
        this.sessionId = sessionId;
        this.description = description;
        this.evidence = evidence;
        this.localDateTime = LocalDateTime.now();
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Object source;
        private String eventType;
        private String eventLevel;
        private String sourceIp;
        private String targetUrl;
        private Integer userId;
        private String sessionId;
        private String description;
        private Map<String, Object> evidence;

        public Builder source(Object source) {
            this.source = source;
            return this;
        }

        public Builder eventType(String eventType) {
            this.eventType = eventType;
            return this;
        }

        public Builder eventLevel(String eventLevel) {
            this.eventLevel = eventLevel;
            return this;
        }

        public Builder sourceIp(String sourceIp) {
            this.sourceIp = sourceIp;
            return this;
        }

        public Builder targetUrl(String targetUrl) {
            this.targetUrl = targetUrl;
            return this;
        }

        public Builder userId(Integer userId) {
            this.userId = userId;
            return this;
        }

        public Builder sessionId(String sessionId) {
            this.sessionId = sessionId;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder evidence(Map<String, Object> evidence) {
            this.evidence = evidence;
            return this;
        }

        public SecurityEvent build() {
            return new SecurityEvent(source, eventType, eventLevel, sourceIp, targetUrl, 
                                   userId, sessionId, description, evidence);
        }
    }
}
