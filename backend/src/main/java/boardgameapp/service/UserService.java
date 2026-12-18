package boardgameapp.service;

import boardgameapp.dto.user.*;
import boardgameapp.model.User;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {

    UserProfileResponseDto getMyProfile();

    UserPublicProfileResponseDto getProfile(String nickname);

    UserProfileResponseDto updateMyProfile(UserUpdateRequestDto requestDto);

    void updatePassword(ChangePasswordRequestDto requestDto);

    UserAvatarResponseDto updateAvatar(MultipartFile file);

    void deleteAvatar();

    User getCurrentUser();

}
