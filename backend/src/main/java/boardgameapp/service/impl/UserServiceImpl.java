package boardgameapp.service.impl;

import boardgameapp.dto.user.ChangePasswordRequestDto;
import boardgameapp.dto.user.UserAvatarResponseDto;
import boardgameapp.dto.user.UserProfileResponseDto;
import boardgameapp.dto.user.UserPublicProfileResponseDto;
import boardgameapp.dto.user.UserUpdateRequestDto;
import boardgameapp.exception.EntityNotFoundException;
import boardgameapp.exception.NicknameAlreadyExistsException;
import boardgameapp.exception.PasswordChangeException;
import boardgameapp.mapper.UserMapper;
import boardgameapp.model.User;
import boardgameapp.repository.UserRepository;
import boardgameapp.service.FileStorageService;
import boardgameapp.service.ImageProcessingService;
import boardgameapp.service.UserService;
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

    @Override
    public UserProfileResponseDto getMyProfile() {
        return userMapper.toProfileDto(getCurrentUser());
    }

    @Override
    public UserPublicProfileResponseDto getProfile(String nickname) {
        return userMapper.toPublicProfileDto(
                userRepository.findUserByNickname(nickname).orElseThrow(
                        () -> new EntityNotFoundException(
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
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                requestDto.getNewPassword(),
                user.getPassword()
        )) {
            throw new PasswordChangeException(
                    "New password must be different from the current password"
            );
        }

        user.setPassword(
                passwordEncoder.encode(requestDto.getNewPassword())
        );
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
                        "Can't find current user"
                ));
    }

    private String buildAvatarUrl(User user) {
        return "/users/" + user.getNickname() + "/avatar";
    }
}
