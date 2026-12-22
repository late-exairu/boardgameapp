package boardgameapp.auth.service;

import boardgameapp.user.model.User;
import java.util.Optional;

public interface RefreshTokenService {
    RefreshTokenResult create(User user);

    Optional<RefreshTokenResult> rotate(String token);

    void revoke(String token);

    void revokeAll(Long userId);

    int deleteExpiredTokens();
}
