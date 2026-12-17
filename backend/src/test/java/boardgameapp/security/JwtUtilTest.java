package boardgameapp.security;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtUtilTest {
    private static final String KEY = "test-only-signing-key-1234567890123456";
    private static final String EMAIL = "player@example.com";
    private final JwtUtil jwt = new JwtUtil(KEY, 60_000);

    @Test
    void validTokenPreservesEmail() {
        String token = jwt.generateToken(EMAIL);
        assertThat(jwt.isValidToken(token)).isTrue();
        assertThat(jwt.getUsername(token)).isEqualTo(EMAIL);
    }

    @Test
    void rejectsExpiredTokenWithoutWaiting() {
        String expired = new JwtUtil(KEY, -60_000).generateToken(EMAIL);
        assertThatThrownBy(() -> jwt.isValidToken(expired)).isInstanceOf(JwtException.class);
    }

    @Test
    void rejectsTokenSignedByAnotherKey() {
        String other = new JwtUtil("other-" + KEY, 60_000).generateToken(EMAIL);
        assertThatThrownBy(() -> jwt.isValidToken(other)).isInstanceOf(JwtException.class);
    }

    @Test
    void rejectsMalformedToken() {
        assertThatThrownBy(() -> jwt.isValidToken("invalid-token"))
                .isInstanceOf(JwtException.class);
    }
}
