package boardgameapp.auth.scheduler;

import boardgameapp.auth.service.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class RefreshTokenCleanupScheduler {
    private final RefreshTokenService refreshTokenService;

    @Scheduled(cron = "${refresh-token.cleanup.cron}", zone = "UTC")
    public void cleanupExpiredTokens() {
        int deleted = refreshTokenService.deleteExpiredTokens();
        log.info("Deleted {} expired refresh tokens", deleted);
    }
}
