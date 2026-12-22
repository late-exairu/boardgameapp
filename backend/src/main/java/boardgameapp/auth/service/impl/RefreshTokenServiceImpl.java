package boardgameapp.auth.service.impl;

import boardgameapp.auth.model.RefreshToken;
import boardgameapp.auth.repository.RefreshTokenRepository;
import boardgameapp.auth.service.RefreshTokenResult;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.security.RefreshTokenGenerator;
import boardgameapp.user.model.User;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RefreshTokenServiceImpl implements RefreshTokenService {
    private final RefreshTokenRepository refreshTokenRepository;
    private final RefreshTokenGenerator refreshTokenGenerator;
    @Value("${refresh-token.expiration}")
    private Duration expiration;

    @Override
    @Transactional
    public RefreshTokenResult create(User user) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(expiration);

        String token = createAndSaveToken(
                user,
                UUID.randomUUID(),
                now,
                expiresAt
        );

        return new RefreshTokenResult(
                user.getUsername(),
                token,
                expiresAt
        );
    }

    @Override
    @Transactional
    public Optional<RefreshTokenResult> rotate(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }

        String tokenHash = refreshTokenGenerator.hash(token);
        Optional<RefreshToken> rotationToken = refreshTokenRepository.findForRotation(tokenHash);

        if (rotationToken.isEmpty()) {
            return Optional.empty();
        }

        RefreshToken currentToken = rotationToken.get();
        if (currentToken.isExpired()) {
            return Optional.empty();
        }

        if (currentToken.isRevoked()) {
            refreshTokenRepository.revokeAllByFamilyId(
                    currentToken.getFamilyId(),
                    Instant.now()
            );
            return Optional.empty();
        }

        currentToken.revoke();

        String newToken = createAndSaveToken(
                currentToken.getUser(),
                currentToken.getFamilyId(),
                Instant.now(),
                currentToken.getExpiresAt()
        );

        return Optional.of(new RefreshTokenResult(
                currentToken.getUser().getUsername(),
                newToken,
                currentToken.getExpiresAt()
        ));
    }

    @Override
    @Transactional
    public void revoke(String token) {
        if (token == null || token.isBlank()) {
            return;
        }

        String tokenHash = refreshTokenGenerator.hash(token);

        refreshTokenRepository.findByTokenHash(tokenHash)
                .ifPresent(refreshToken ->
                        refreshTokenRepository.revokeAllByFamilyId(
                                refreshToken.getFamilyId(),
                                Instant.now()
                        )
                );
    }

    @Override
    @Transactional
    public void revokeAll(Long userId) {
        refreshTokenRepository.revokeAllByUserId(
                userId,
                Instant.now()
        );
    }

    @Override
    @Transactional
    public int deleteExpiredTokens() {
        return refreshTokenRepository.deleteExpiredTokens(Instant.now());
    }

    private String createAndSaveToken(
            User user,
            UUID familyId,
            Instant createdAt,
            Instant expiresAt
    ) {
        String token = refreshTokenGenerator.generate();
        String tokenHash = refreshTokenGenerator.hash(token);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(tokenHash);
        refreshToken.setFamilyId(familyId);
        refreshToken.setCreatedAt(createdAt);
        refreshToken.setExpiresAt(expiresAt);

        refreshTokenRepository.save(refreshToken);
        return token;
    }
}
