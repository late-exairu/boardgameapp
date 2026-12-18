package boardgameapp.controller;

import boardgameapp.dto.user.*;
import boardgameapp.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/{nickname}")
    public UserPublicProfileResponseDto getProfileByNickname(
            @PathVariable String nickname
    ) {
        return null;
    }

    @GetMapping("/me")
    public UserProfileResponseDto getMyProfile() {
        return null;
    }

    @PatchMapping("/me")
    public UserProfileResponseDto updateMyProfile(
            @RequestBody @Valid UserUpdateRequestDto requestDto
    ) {
        return null;
    }

    @PatchMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updatePassword(
            @RequestBody @Valid ChangePasswordRequestDto requestDto
    ) {
    }

    @PostMapping("/me/avatar")
    public UserAvatarResponseDto updateAvatar(@RequestParam("file") MultipartFile file) {
        return null;
    }

    @DeleteMapping("/me/avatar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAvatar() {
        return;
    }

}
