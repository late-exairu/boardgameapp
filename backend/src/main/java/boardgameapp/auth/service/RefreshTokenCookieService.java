package boardgameapp.auth.service;

import java.time.Duration;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
public class RefreshTokenCookieService {
    private static final String COOKIE_NAME = "refreshToken";
    private static final String SAME_SITE = "Lax";

    private final boolean secure;
    private final String path;

    public RefreshTokenCookieService(
            @Value("${refresh-token.cookie.secure}") boolean secure,
            @Value("${refresh-token.cookie.path}") String path
    ) {
        this.secure = secure;
        this.path = path;
    }

    public ResponseCookie createCookie(String token, Instant expiresAt) {
        Duration maxAge = Duration.between(Instant.now(), expiresAt);

        if (maxAge.isNegative() || maxAge.isZero()) {
            return deleteCookie();
        }

        return buildCookie(token, maxAge);
    }

    public ResponseCookie deleteCookie() {
        return buildCookie("", Duration.ZERO);
    }

    private ResponseCookie buildCookie(String token, Duration maxAge) {
        return ResponseCookie.from(COOKIE_NAME, token)
                .httpOnly(true)
                .secure(secure)
                .sameSite(SAME_SITE)
                .path(path)
                .maxAge(maxAge)
                .build();
    }
}
