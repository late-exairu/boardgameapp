package boardgameapp.auth.service.impl;

import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.service.AuthService;
import boardgameapp.auth.service.AuthenticationResult;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.exception.RegistrationException;
import boardgameapp.security.AuthenticationService;
import boardgameapp.user.dto.UserResponseDto;
import boardgameapp.user.mapper.UserMapper;
import boardgameapp.user.model.Role;
import boardgameapp.user.model.RoleName;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.RoleRepository;
import boardgameapp.user.repository.UserRepository;
import boardgameapp.user.service.UserService;
import java.time.LocalDateTime;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final AuthenticationService authenticationService;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokenService;
    private final UserService userService;

    @Override
    public UserResponseDto register(UserRegistrationRequestDto requestDto) {
        if (userRepository.existsUserByEmail(requestDto.getEmail())) {
            throw new RegistrationException(
                    ErrorCode.EMAIL_TAKEN,
                    "User with this email already exists"
            );
        }
        if (userRepository.existsUserByNickname(requestDto.getNickname())) {
            throw new RegistrationException(
                    ErrorCode.NICKNAME_TAKEN,
                    "User with this nickname already exists"
            );
        }
        Role role = roleRepository.findByRoleName(RoleName.USER).orElseThrow(
                () -> new EntityNotFoundException(
                        ErrorCode.ROLE_NOT_FOUND,
                        "Can't find role User"
                )
        );
        User user = userMapper.toEntity(requestDto, Set.of(role));
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setCreatedAt(LocalDateTime.now());
        return userMapper.toDto(userRepository.save(user));
    }

    @Override
    public AuthenticationResult login(UserLoginRequestDto requestDto) {
        return authenticationService.authentication(requestDto);
    }

    @Override
    public AuthenticationResult refresh(String token) {
        return authenticationService.refresh(token);
    }

    @Override
    public void logout(String token) {
        refreshTokenService.revoke(token);
    }

    @Override
    public void logoutAll() {
        User user = userService.getCurrentUser();
        refreshTokenService.revokeAll(user.getId());
    }
}
