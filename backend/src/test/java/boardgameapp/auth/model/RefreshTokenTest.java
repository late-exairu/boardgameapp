package boardgameapp.auth.model;

import java.time.Instant;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class RefreshTokenTest {
    private final RefreshToken token = new RefreshToken();

    @Test
    void pastExpirationMakesTokenExpiredWithoutRevokingIt() {
        token.setExpiresAt(Instant.EPOCH);

        assertThat(token.isExpired()).isTrue();
        assertThat(token.isRevoked()).isFalse();
    }

    @Test
    void revokeMarksUnexpiredTokenAsRevoked() {
        token.setExpiresAt(Instant.MAX);
        assertThat(token.isRevoked()).isFalse();

        token.revoke();

        assertThat(token.isRevoked()).isTrue();
        assertThat(token.isExpired()).isFalse();
    }
}
