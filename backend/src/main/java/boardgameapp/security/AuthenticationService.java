package boardgameapp.security;

import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.service.AuthenticationResult;
import boardgameapp.auth.service.RefreshTokenResult;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.common.exception.InvalidRefreshTokenException;
import boardgameapp.user.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticationService {
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final RefreshTokenService refreshTokenService;

    public AuthenticationResult authentication(UserLoginRequestDto requestDto) {
        Authentication authentication = authenticationManager
                .authenticate(
                        new UsernamePasswordAuthenticationToken(
                                requestDto.getEmail(),
                                requestDto.getPassword()
                        )
                );

        User user = (User) authentication.getPrincipal();

        String accessToken = jwtUtil.generateToken(user.getUsername());

        RefreshTokenResult refreshTokenResult = refreshTokenService.create(user);

        return new AuthenticationResult(
                accessToken,
                refreshTokenResult
        );
    }

    public AuthenticationResult refresh(String token) {
        RefreshTokenResult result = refreshTokenService.rotate(token)
                .orElseThrow(InvalidRefreshTokenException::new);

        String accessToken = jwtUtil.generateToken(result.username());

        return new AuthenticationResult(accessToken, result);
    }
}
