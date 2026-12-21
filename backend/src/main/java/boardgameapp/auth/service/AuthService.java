package boardgameapp.auth.service;

import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.dto.UserLoginResponseDto;
import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.user.dto.UserResponseDto;

public interface AuthService {

    UserResponseDto register(UserRegistrationRequestDto requestDto);

    UserLoginResponseDto login(UserLoginRequestDto requestDto);
}
