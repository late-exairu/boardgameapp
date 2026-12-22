package boardgameapp.user.controller;

import boardgameapp.auth.service.RefreshTokenCookieService;
import boardgameapp.user.dto.ChangePasswordRequestDto;
import boardgameapp.user.dto.UserAvatarResponseDto;
import boardgameapp.user.dto.UserProfileResponseDto;
import boardgameapp.user.dto.UserPublicProfileResponseDto;
import boardgameapp.user.dto.UserUpdateRequestDto;
import boardgameapp.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Tag(
        name = "User API",
        description = "User profile management, password and avatar operations"
)
public class UserController {
    private final UserService userService;
    private final RefreshTokenCookieService refreshTokenCookieService;

    @GetMapping("/{nickname}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Operation(
            summary = "Get user profile by nickname",
            description = "Returns public profile information of a registered user"
    )
    public UserPublicProfileResponseDto getProfileByNickname(
            @PathVariable String nickname
    ) {
        return userService.getProfile(nickname);
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Operation(
            summary = "Get my profile",
            description = "Returns the authenticated user's profile, including email"
    )
    public UserProfileResponseDto getMyProfile() {
        return userService.getMyProfile();
    }

    @PatchMapping("/me")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Operation(
            summary = "Update my profile",
            description = "Updates the authenticated user's profile. "
                    + "Only provided non-null fields will be updated."
    )
    public UserProfileResponseDto updateMyProfile(
            @RequestBody @Valid UserUpdateRequestDto requestDto
    ) {
        return userService.updateMyProfile(requestDto);
    }

    @PatchMapping("/me/password")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Operation(
            summary = "Change my password",
            description = "Change password and revoke all refresh token sessions"
    )
    public ResponseEntity<Void> updatePassword(
            @RequestBody @Valid ChangePasswordRequestDto requestDto
    ) {
        userService.updatePassword(requestDto);

        ResponseCookie cookie = refreshTokenCookieService.deleteCookie();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }

    @PostMapping("/me/avatar")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public UserAvatarResponseDto updateAvatar(@RequestParam("file") MultipartFile file) {
        return userService.updateAvatar(file);
    }

    @DeleteMapping("/me/avatar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public void deleteAvatar() {
        userService.deleteAvatar();
    }

    @GetMapping(
            value = "/{nickname}/avatar",
            produces = MediaType.IMAGE_JPEG_VALUE
    )
    public Resource getAvatar(@PathVariable String nickname) {
        return userService.getAvatar(nickname);
    }

}
