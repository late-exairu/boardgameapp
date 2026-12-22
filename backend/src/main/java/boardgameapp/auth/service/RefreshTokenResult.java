package boardgameapp.auth.service;

import java.time.Instant;

public record RefreshTokenResult(
        String username,
        String refreshToken,
        Instant expiresAt
) {
    @Override
    public String toString() {
        return "RefreshTokenResult[REDACTED]";
    }
}
