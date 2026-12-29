# syntax=docker/dockerfile:1

# ---------- 基础构建阶段：Maven + JDK 17 ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# 先拷贝 pom 并预下载依赖，利用构建缓存
COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src

# ---------- 开发阶段：源码挂载 + spring-boot:run（支持 devtools 热重启与 JDWP 调试） ----------
FROM build AS dev
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
EXPOSE 8080 5005
CMD ["mvn", "-B", "spring-boot:run", \
     "-Dspring-boot.run.jvmArguments=-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005"]

# ---------- 打包阶段：生成可执行 jar ----------
FROM build AS package
RUN mvn -B clean package -DskipTests

# ---------- 生产运行阶段：仅 JRE 17 ----------
FROM eclipse-temurin:17-jre-alpine AS prod
WORKDIR /app

RUN apk add --no-cache curl

ARG APP_JAR=pet-management-system-1.0-SNAPSHOT.jar
COPY --from=package /app/target/${APP_JAR} app.jar

ENV JAVA_OPTS=""
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
