package boardgameapp.auth.service;

public record AuthenticationResult(
        String accessToken,
        RefreshTokenResult refreshTokenResult
) {
    @Override
    public String toString() {
        return "AuthenticationResult[REDACTED]";
    }
}
