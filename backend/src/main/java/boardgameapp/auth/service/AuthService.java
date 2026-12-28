package boardgameapp.auth.service;

import boardgameapp.auth.dto.ChangePasswordRequestDto;
import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.user.dto.UserResponseDto;

public interface AuthService {

    UserResponseDto register(UserRegistrationRequestDto requestDto);

    AuthenticationResult login(UserLoginRequestDto requestDto);

    AuthenticationResult refresh(String token);

    void logout(String token);

    void logoutAll();

    void updatePassword(ChangePasswordRequestDto requestDto);
}
