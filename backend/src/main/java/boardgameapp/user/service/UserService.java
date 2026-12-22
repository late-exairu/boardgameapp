package boardgameapp.user.service;

import boardgameapp.user.dto.ChangePasswordRequestDto;
import boardgameapp.user.dto.UserAvatarResponseDto;
import boardgameapp.user.dto.UserProfileResponseDto;
import boardgameapp.user.dto.UserPublicProfileResponseDto;
import boardgameapp.user.dto.UserUpdateRequestDto;
import boardgameapp.user.model.User;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {

    UserProfileResponseDto getMyProfile();

    UserPublicProfileResponseDto getProfile(String nickname);

    UserProfileResponseDto updateMyProfile(UserUpdateRequestDto requestDto);

    void updatePassword(ChangePasswordRequestDto requestDto);

    UserAvatarResponseDto updateAvatar(MultipartFile file);

    void deleteAvatar();

    Resource getAvatar(String nickname);

    User getCurrentUser();

}
