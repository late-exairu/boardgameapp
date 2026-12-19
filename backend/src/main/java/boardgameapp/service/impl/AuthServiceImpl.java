package boardgameapp.service.impl;

import boardgameapp.dto.user.UserLoginRequestDto;
import boardgameapp.dto.user.UserLoginResponseDto;
import boardgameapp.dto.user.UserRegistrationRequestDto;
import boardgameapp.dto.user.UserResponseDto;
import boardgameapp.exception.EntityNotFoundException;
import boardgameapp.exception.RegistrationException;
import boardgameapp.mapper.UserMapper;
import boardgameapp.model.Role;
import boardgameapp.model.RoleName;
import boardgameapp.model.User;
import boardgameapp.repository.RoleRepository;
import boardgameapp.repository.UserRepository;
import boardgameapp.security.AuthenticationService;
import boardgameapp.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Set;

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
