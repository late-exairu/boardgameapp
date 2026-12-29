package boardgameapp.security;

import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.UserRepository;
import boardgameapp.user.service.CurrentUserProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SecurityContextCurrentUserProvider implements CurrentUserProvider {
    private final UserRepository userRepository;

    @Override
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof User user)) {
            throw new AuthenticationCredentialsNotFoundException("Authentication is required");
        }
        return user;
    }

    @Override
    public User getCurrentUserForUpdate() {
        Long id = getCurrentUser().getId();

        return userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        ErrorCode.USER_NOT_FOUND,
                        "Can't find current user"
                ));
    }
}
