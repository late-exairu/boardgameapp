package boardgameapp.auth.service.impl;

import boardgameapp.auth.model.RefreshToken;
import boardgameapp.auth.repository.RefreshTokenRepository;
import boardgameapp.auth.service.RefreshTokenResult;
import boardgameapp.security.RefreshTokenGenerator;
import boardgameapp.user.model.User;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceImplTest {
    private static final Duration LIFETIME = Duration.ofHours(7);

    @Mock
    private RefreshTokenRepository repository;
    @Mock
    private RefreshTokenGenerator generator;
    @InjectMocks
    private RefreshTokenServiceImpl service;
    @Captor
    private ArgumentCaptor<RefreshToken> tokenCaptor;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(service, "expiration", LIFETIME);
    }

    @Test
    void createReturnsRawTokenAndSavesOnlyItsHash() {
        User user = new User();
        user.setEmail("player@example.com");
        when(generator.generate()).thenReturn("raw-token");
        when(generator.hash("raw-token")).thenReturn("token-hash");

        Instant before = Instant.now();
        RefreshTokenResult result = service.create(user);
        Instant after = Instant.now();

        verify(repository).save(tokenCaptor.capture());
        RefreshToken saved = tokenCaptor.getValue();
        assertThat(result.refreshToken()).isEqualTo("raw-token");
        assertThat(result.username()).isEqualTo(user.getEmail());
        assertThat(result.expiresAt()).isEqualTo(saved.getExpiresAt());
        assertThat(saved.getTokenHash()).isEqualTo("token-hash");
        assertThat(saved.getUser()).isSameAs(user);
        assertThat(saved.getFamilyId()).isNotNull();
        assertThat(saved.getCreatedAt()).isBetween(before, after);
        assertThat(saved.getExpiresAt()).isEqualTo(saved.getCreatedAt().plus(LIFETIME));
        assertThat(saved.getRevokedAt()).isNull();
    }
}
