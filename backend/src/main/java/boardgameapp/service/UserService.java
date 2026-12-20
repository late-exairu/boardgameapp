package boardgameapp.service;

import boardgameapp.dto.user.ChangePasswordRequestDto;
import boardgameapp.dto.user.UserAvatarResponseDto;
import boardgameapp.dto.user.UserProfileResponseDto;
import boardgameapp.dto.user.UserPublicProfileResponseDto;
import boardgameapp.dto.user.UserUpdateRequestDto;
import boardgameapp.model.User;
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
