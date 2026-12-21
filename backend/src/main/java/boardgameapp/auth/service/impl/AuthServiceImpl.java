package boardgameapp.auth.service.impl;

import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.dto.UserLoginResponseDto;
import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.service.AuthService;
import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.RegistrationException;
import boardgameapp.security.AuthenticationService;
import boardgameapp.user.dto.UserResponseDto;
import boardgameapp.user.mapper.UserMapper;
import boardgameapp.user.model.Role;
import boardgameapp.user.model.RoleName;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.RoleRepository;
import boardgameapp.user.repository.UserRepository;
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

    @Override
    public UserResponseDto register(UserRegistrationRequestDto requestDto) {
        if (userRepository.existsUserByEmail(requestDto.getEmail())) {
            throw new RegistrationException(
                    "User with this email already exists"
            );
        }
        if (userRepository.existsUserByNickname(requestDto.getNickname())) {
            throw new RegistrationException(
                    "User with this nickname already exists"
            );
        }
        Role role = roleRepository.findByRoleName(RoleName.USER).orElseThrow(
                () -> new EntityNotFoundException(
                        "Can't find role User"
                )
        );
        User user = userMapper.toEntity(requestDto, Set.of(role));
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setCreatedAt(LocalDateTime.now());
        return userMapper.toDto(userRepository.save(user));
    }

    @Override
    public UserLoginResponseDto login(UserLoginRequestDto requestDto) {
        return authenticationService.authentication(requestDto);
    }
}
