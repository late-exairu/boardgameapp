package boardgameapp.auth.service.impl;

import boardgameapp.auth.dto.ChangePasswordRequestDto;
import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.mapper.RegistrationMapper;
import boardgameapp.auth.repository.PasswordResetTokenRepository;
import boardgameapp.auth.service.AuthService;
import boardgameapp.auth.service.AuthenticationResult;
import boardgameapp.auth.service.AuthenticationService;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.exception.PasswordChangeException;
import boardgameapp.common.exception.RegistrationException;
import boardgameapp.user.dto.UserResponseDto;
import boardgameapp.user.model.Role;
import boardgameapp.user.model.RoleName;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.RoleRepository;
import boardgameapp.user.repository.UserRepository;
import boardgameapp.user.service.CurrentUserProvider;
import java.time.LocalDateTime;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final AuthenticationService authenticationService;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final RegistrationMapper registrationMapper;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenService refreshTokenService;
    private final CurrentUserProvider currentUserProvider;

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
        User user = registrationMapper.toEntity(requestDto, Set.of(role));
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setCreatedAt(LocalDateTime.now());
        return registrationMapper.toDto(userRepository.save(user));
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
        User user = currentUserProvider.getCurrentUser();
        refreshTokenService.revokeAll(user.getId());
    }

    @Override
    @Transactional
    public void updatePassword(ChangePasswordRequestDto requestDto) {
        User user = currentUserProvider.getCurrentUserForUpdate();

        if (!passwordEncoder.matches(
                requestDto.getCurrentPassword(),
                user.getPassword()
        )) {
            throw new PasswordChangeException(
                    ErrorCode.INVALID_CURRENT_PASSWORD,
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                requestDto.getNewPassword(),
                user.getPassword()
        )) {
            throw new PasswordChangeException(
                    ErrorCode.PASSWORD_NOT_CHANGED,
                    "New password must be different from the current password"
            );
        }

        user.setPassword(
                passwordEncoder.encode(requestDto.getNewPassword())
        );

        passwordResetTokenRepository.invalidateByUserId(user.getId());
        refreshTokenService.revokeAll(user.getId());
    }
}
