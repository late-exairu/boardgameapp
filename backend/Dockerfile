# syntax=docker/dockerfile:1

FROM eclipse-temurin:25-jdk AS build

WORKDIR /workspace

COPY .mvn/ .mvn/
COPY mvnw pom.xml checkstyle.xml ./

RUN --mount=type=cache,target=/root/.m2 \
    chmod +x mvnw \
    && ./mvnw -B -DskipTests dependency:go-offline

COPY src/ src/

RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -DskipTests package

FROM eclipse-temurin:25-jre AS runtime

WORKDIR /app
ENV HOME=/tmp

COPY --from=build --chown=10001:10001 /workspace/target/boardgameapp-*.jar /app/app.jar

RUN mkdir -p /app/uploads \
    && chown -R 10001:10001 /app/uploads

USER 10001:10001

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
