package boardgameapp.auth.controller;

import boardgameapp.auth.dto.ChangePasswordRequestDto;
import boardgameapp.auth.service.AuthService;
import boardgameapp.auth.service.RefreshTokenCookieService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Tag(name = "Auth API")
public class PasswordController {
    private final AuthService authService;
    private final RefreshTokenCookieService refreshTokenCookieService;

    @PatchMapping("/users/me/password")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Operation(
            summary = "Change my password",
            description = "Change password and revoke all refresh token sessions"
    )
    public ResponseEntity<Void> updatePassword(
            @RequestBody @Valid ChangePasswordRequestDto requestDto
    ) {
        authService.updatePassword(requestDto);

        ResponseCookie cookie = refreshTokenCookieService.deleteCookie();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }
}
