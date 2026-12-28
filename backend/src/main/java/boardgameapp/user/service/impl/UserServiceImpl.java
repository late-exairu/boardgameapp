package boardgameapp.user.service.impl;

import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.exception.NicknameAlreadyExistsException;
import boardgameapp.common.exception.PasswordChangeException;
import boardgameapp.common.storage.FileStorageService;
import boardgameapp.common.storage.ImageProcessingService;
import boardgameapp.user.dto.ChangePasswordRequestDto;
import boardgameapp.user.dto.UserAvatarResponseDto;
import boardgameapp.user.dto.UserProfileResponseDto;
import boardgameapp.user.dto.UserPublicProfileResponseDto;
import boardgameapp.user.dto.UserUpdateRequestDto;
import boardgameapp.user.mapper.UserMapper;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.UserRepository;
import boardgameapp.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;
    private final ImageProcessingService imageProcessingService;
    private final RefreshTokenService refreshTokenService;

    @Override
    public UserProfileResponseDto getMyProfile() {
        return userMapper.toProfileDto(getCurrentUser());
    }

    @Override
    public UserPublicProfileResponseDto getProfile(String nickname) {
        return userMapper.toPublicProfileDto(
                userRepository.findUserByNickname(nickname).orElseThrow(
                        () -> new EntityNotFoundException(
                                ErrorCode.USER_NOT_FOUND,
                                "Can't find user by nickname: " + nickname
                        )
                )
        );
    }

    @Override
    @Transactional
    public UserProfileResponseDto updateMyProfile(
            UserUpdateRequestDto requestDto
    ) {
        User user = getCurrentUserForUpdate();
        if (requestDto.getNickname() != null
                && userRepository.existsByNicknameAndIdNot(
                requestDto.getNickname(),
                user.getId()
        )) {
            throw new NicknameAlreadyExistsException(
                    "This nickname is already taken"
            );
        }
        userMapper.updateUserFromDto(requestDto, user);
        if (user.getAvatarUrl() != null) {
            user.setAvatarUrl(buildAvatarUrl(user));
        }
        return userMapper.toProfileDto(user);
    }

    @Override
    @Transactional
    public void updatePassword(ChangePasswordRequestDto requestDto) {
        User user = getCurrentUserForUpdate();

        if (!passwordEncoder.matches(
                requestDto.getCurrentPassword(),
                user.getPassword()
        )) {
            throw new PasswordChangeException(
                    ErrorCode.INVALID_CURRENT_PASSWORD,
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                requestDto.getNewPassword(),
                user.getPassword()
        )) {
            throw new PasswordChangeException(
                    ErrorCode.PASSWORD_NOT_CHANGED,
                    "New password must be different from the current password"
            );
        }

        user.setPassword(
                passwordEncoder.encode(requestDto.getNewPassword())
        );

        refreshTokenService.revokeAll(user.getId());
    }

    @Override
    @Transactional
    public UserAvatarResponseDto updateAvatar(MultipartFile file) {
        byte[] images = imageProcessingService.processAvatar(file);
        User currentUser = getCurrentUserForUpdate();
        fileStorageService.saveAvatar(currentUser.getId(), images);
        String avatarUrl = buildAvatarUrl(currentUser);
        currentUser.setAvatarUrl(avatarUrl);
        return new UserAvatarResponseDto(avatarUrl);
    }

    @Override
    @Transactional
    public void deleteAvatar() {
        User user = getCurrentUserForUpdate();
        fileStorageService.deleteAvatar(user.getId());
        user.setAvatarUrl(null);
    }

    @Override
    public Resource getAvatar(String nickname) {
        User user = userRepository.findUserByNickname(nickname).orElseThrow(
                () -> new EntityNotFoundException(
                        ErrorCode.USER_NOT_FOUND,
                        "Can't find user by nickname: " + nickname
                )
        );
        return fileStorageService.loadAvatar(user.getId());
    }

    @Override
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (User) authentication.getPrincipal();
    }

    private User getCurrentUserForUpdate() {
        Long id = getCurrentUser().getId();

        return userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        ErrorCode.USER_NOT_FOUND,
                        "Can't find current user"
                ));
    }

    private String buildAvatarUrl(User user) {
        return "/users/" + user.getNickname() + "/avatar";
    }
}
