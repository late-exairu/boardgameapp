package boardgameapp.auth.repository;

import boardgameapp.auth.model.RefreshToken;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<RefreshToken> findByTokenHash(String tokenHash);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
        UPDATE RefreshToken r
        SET r.revokedAt = :now
        WHERE r.familyId = :familyId
        AND r.revokedAt IS NULL
            """)
    int revokeAllByFamilyId(
            @Param("familyId") UUID familyId,
            @Param("now") Instant now
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT t FROM RefreshToken t
        JOIN FETCH t.user
        WHERE t.tokenHash = :tokenHash
            """)
    Optional<RefreshToken> findForRotation(
            @Param("tokenHash") String tokenHash
    );

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
        UPDATE RefreshToken r
        SET r.revokedAt = :now
        WHERE r.user.id = :userId
        AND r.revokedAt IS NULL
            """)
    int revokeAllByUserId(
            @Param("userId") Long userId,
            @Param("now") Instant now
    );

    @Modifying
    @Query("DELETE FROM RefreshToken t WHERE t.expiresAt <= :now")
    int deleteExpiredTokens(@Param("now") Instant now);
}
