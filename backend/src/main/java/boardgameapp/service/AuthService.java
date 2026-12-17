package boardgameapp.service;

import boardgameapp.dto.user.UserLoginRequestDto;
import boardgameapp.dto.user.UserLoginResponseDto;
import boardgameapp.dto.user.UserRegistrationRequestDto;
import boardgameapp.dto.user.UserResponseDto;

public interface AuthService {

    UserResponseDto register(UserRegistrationRequestDto requestDto);

    UserLoginResponseDto login(UserLoginRequestDto requestDto);
}
