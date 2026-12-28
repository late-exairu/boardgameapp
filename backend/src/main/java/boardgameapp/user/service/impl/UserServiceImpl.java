package boardgameapp.user.service.impl;

import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.exception.NicknameAlreadyExistsException;
import boardgameapp.common.storage.FileStorageService;
import boardgameapp.common.storage.ImageProcessingService;
import boardgameapp.user.dto.UserAvatarResponseDto;
import boardgameapp.user.dto.UserProfileResponseDto;
import boardgameapp.user.dto.UserPublicProfileResponseDto;
import boardgameapp.user.dto.UserUpdateRequestDto;
import boardgameapp.user.mapper.UserMapper;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.UserRepository;
import boardgameapp.user.service.CurrentUserProvider;
import boardgameapp.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final FileStorageService fileStorageService;
    private final ImageProcessingService imageProcessingService;
    private final CurrentUserProvider currentUserProvider;

    @Override
    public UserProfileResponseDto getMyProfile() {
        return userMapper.toProfileDto(currentUserProvider.getCurrentUser());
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
        User user = currentUserProvider.getCurrentUserForUpdate();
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
    public UserAvatarResponseDto updateAvatar(MultipartFile file) {
        byte[] images = imageProcessingService.processAvatar(file);
        User currentUser = currentUserProvider.getCurrentUserForUpdate();
        fileStorageService.saveAvatar(currentUser.getId(), images);
        String avatarUrl = buildAvatarUrl(currentUser);
        currentUser.setAvatarUrl(avatarUrl);
        return new UserAvatarResponseDto(avatarUrl);
    }

    @Override
    @Transactional
    public void deleteAvatar() {
        User user = currentUserProvider.getCurrentUserForUpdate();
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

    private String buildAvatarUrl(User user) {
        return "/users/" + user.getNickname() + "/avatar";
    }
}
