package boardgameapp.auth.controller;

import boardgameapp.auth.dto.ForgotPasswordRequestDto;
import boardgameapp.auth.dto.ResetPasswordRequestDto;
import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.dto.UserLoginResponseDto;
import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.service.AuthService;
import boardgameapp.auth.service.AuthenticationResult;
import boardgameapp.auth.service.PasswordResetService;
import boardgameapp.auth.service.RefreshTokenCookieService;
import boardgameapp.auth.service.RefreshTokenResult;
import boardgameapp.user.dto.UserResponseDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Auth API", description = "API for managing authentication")
public class AuthController {
    private final PasswordResetService passwordResetService;
    private final AuthService authService;
    private final RefreshTokenCookieService refreshTokenCookieService;

    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.ACCEPTED)
    @Operation(summary = "Request a password reset email")
    public void forgotPassword(@RequestBody @Valid ForgotPasswordRequestDto requestDto) {
        passwordResetService.requestReset(requestDto.email());
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Set a new password using a one-time link")
    public ResponseEntity<Void> resetPassword(
            @RequestBody @Valid ResetPasswordRequestDto requestDto
    ) {
        passwordResetService.resetPassword(requestDto.token(), requestDto.newPassword());
        return buildLogoutResponse();
    }

    @PostMapping("/login")
    @Operation(summary = "Login", description = "User authentication")
    public ResponseEntity<UserLoginResponseDto> login(
            @RequestBody @Valid UserLoginRequestDto requestDto
    ) {
        AuthenticationResult result = authService.login(requestDto);

        return buildAuthenticationResponse(result);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register new user", description = "Register new user")
    public UserResponseDto register(@RequestBody @Valid UserRegistrationRequestDto requestDto) {
        return authService.register(requestDto);
    }

    @PostMapping("/refresh")
    @Operation(
            summary = "Refresh tokens",
            description = "Generate a new token pair using a refresh token"
    )
    public ResponseEntity<UserLoginResponseDto> refresh(
            @CookieValue(name = "refreshToken", required = false) String token
    ) {
        AuthenticationResult result = authService.refresh(token);

        return buildAuthenticationResponse(result);
    }

    @PostMapping("/logout")
    @Operation(
            summary = "Logout",
            description = "Revoke the current refresh token session"
    )
    public ResponseEntity<Void> logout(
            @CookieValue(name = "refreshToken", required = false) String token
    ) {
        authService.logout(token);

        return buildLogoutResponse();
    }

    @PostMapping("/logout-all")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Operation(
            summary = "Logout from all devices",
            description = "Revoke all refresh token sessions"
    )
    public ResponseEntity<Void> logoutAll() {
        authService.logoutAll();

        return buildLogoutResponse();
    }

    @GetMapping("/csrf")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(
            summary = "Initialize CSRF protection",
            description = "Issue a CSRF token cookie"
    )
    public void csrf() {
    }

    @GetMapping("/test")
    public String test() {
        return "Ok";
    }

    private ResponseEntity<UserLoginResponseDto> buildAuthenticationResponse(
            AuthenticationResult result
    ) {
        RefreshTokenResult refreshToken = result.refreshTokenResult();

        ResponseCookie cookie = refreshTokenCookieService.createCookie(
                refreshToken.refreshToken(),
                refreshToken.expiresAt()
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new UserLoginResponseDto(result.accessToken()));
    }

    private ResponseEntity<Void> buildLogoutResponse() {
        ResponseCookie cookie = refreshTokenCookieService.deleteCookie();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }
}
