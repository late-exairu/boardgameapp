package boardgameapp.auth;

import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.model.RefreshToken;
import boardgameapp.auth.repository.RefreshTokenRepository;
import boardgameapp.auth.service.AuthService;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.security.RefreshTokenGenerator;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.UserRepository;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class RefreshTokenIntegrationTest {
    @Autowired private AuthService auth;
    @Autowired private UserRepository users;
    @Autowired private RefreshTokenService service;
    @Autowired private RefreshTokenRepository tokens;
    @Autowired private RefreshTokenGenerator generator;
    @Autowired private EntityManager entityManager;

    @Test
    void separateLoginsCreateIndependentTokenFamiliesForSameUser() {
        User user = registerUser();
        String first = service.create(user).refreshToken();
        String second = service.create(user).refreshToken();
        tokens.flush();
        entityManager.clear();

        RefreshToken firstToken = tokens.findByTokenHash(generator.hash(first)).orElseThrow();
        RefreshToken secondToken = tokens.findByTokenHash(generator.hash(second)).orElseThrow();
        assertThat(firstToken.getUser().getId()).isEqualTo(user.getId());
        assertThat(secondToken.getUser().getId()).isEqualTo(user.getId());
        assertThat(firstToken.getFamilyId()).isNotNull().isNotEqualTo(secondToken.getFamilyId());
        assertThat(tokens.findByTokenHash(first)).isEmpty();
    }

    @Test
    void cleanupDeletesOnlyExpiredTokensAndCanRunTwice() {
        User user = registerUser();
        RefreshToken active = createToken(user);
        RefreshToken revoked = createToken(user);
        revoked.revoke();
        RefreshToken expired = createToken(user);
        Instant past = Instant.now().minusSeconds(60);
        expired.setExpiresAt(past);
        RefreshToken expiredRevoked = createToken(user);
        expiredRevoked.setExpiresAt(past);
        expiredRevoked.revoke();
        tokens.flush();
        entityManager.clear();

        assertThat(service.deleteExpiredTokens()).isEqualTo(2);
        assertThat(tokens.findById(expired.getId())).isEmpty();
        assertThat(tokens.findById(expiredRevoked.getId())).isEmpty();
        assertThat(tokens.findById(active.getId())).isPresent();
        assertThat(tokens.findById(revoked.getId()).orElseThrow().isRevoked()).isTrue();
        assertThat(service.deleteExpiredTokens()).isZero();
    }

    private RefreshToken createToken(User user) {
        String raw = service.create(user).refreshToken();
        return tokens.findByTokenHash(generator.hash(raw)).orElseThrow();
    }

    private User registerUser() {
        UserRegistrationRequestDto request = new UserRegistrationRequestDto();
        request.setEmail("sessions@example.com");
        request.setNickname("player1");
        request.setPassword("test-password");
        auth.register(request);
        return users.findUserByEmail(request.getEmail()).orElseThrow();
    }
}
