package boardgameapp.auth.service.impl;

import boardgameapp.auth.model.PasswordResetToken;
import boardgameapp.auth.repository.PasswordResetTokenRepository;
import boardgameapp.auth.service.PasswordResetService;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.common.email.EmailService;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.exception.PasswordChangeException;
import boardgameapp.security.RefreshTokenGenerator;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.UserRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Slf4j
@Service
@RequiredArgsConstructor
public class PasswordResetServiceImpl implements PasswordResetService {
    private static final Duration LIFETIME = Duration.ofMinutes(15);
    private static final Duration COOLDOWN = Duration.ofMinutes(1);
    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final RefreshTokenGenerator generator;
    private final RefreshTokenService refreshTokenService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final TransactionTemplate transactions;

    @Value("${app.password-reset.url}")
    private String resetUrl;

    @Override
    @Async("passwordResetExecutor")
    public void requestReset(String email) {
        if (resetUrl.isBlank()) {
            log.warn("Password reset URL is not configured");
            return;
        }

        String token = generator.generate();
        String recipient = transactions.execute(status -> userRepository
                .findForPasswordReset(email)
                .flatMap(user -> issueToken(user, token))
                .orElse(null));

        if (recipient == null) {
            return;
        }

        String text = "Щоб змінити пароль у BoardGameApp, перейдіть за посиланням:\n\n"
                + resetUrl + "#token=" + token
                + "\n\nПосилання діє " + LIFETIME.toMinutes() + " хвилин."
                + "\nЯкщо ви не надсилали цей запит, проігноруйте лист.";
        try {
            emailService.send(recipient, "Відновлення пароля BoardGameApp", text);
        } catch (MailException e) {
            log.error("Password reset email delivery failed: {}", e.getClass().getSimpleName());
        }
    }

    private Optional<String> issueToken(User user, String token) {
        PasswordResetToken reset = tokenRepository.findByUserId(user.getId())
                .orElseGet(PasswordResetToken::new);
        Instant now = Instant.now();
        if (reset.getRequestedAt() != null && reset.getRequestedAt().plus(COOLDOWN).isAfter(now)) {
            return Optional.empty();
        }

        reset.setUser(user);
        reset.setTokenHash(generator.hash(token));
        reset.setRequestedAt(now);
        reset.setExpiresAt(now.plus(LIFETIME));
        tokenRepository.save(reset);
        return Optional.of(user.getEmail());
    }

    @Override
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken reset = tokenRepository.findForReset(generator.hash(token))
                .orElseThrow(() -> new PasswordChangeException(
                        ErrorCode.RESET_LINK_INVALID,
                        "Invalid reset link"
                ));

        if (!reset.getExpiresAt().isAfter(Instant.now())) {
            throw new PasswordChangeException(
                    ErrorCode.RESET_LINK_EXPIRED,
                    "Reset link has expired"
            );
        }

        User user = reset.getUser();
        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new PasswordChangeException(
                    ErrorCode.PASSWORD_NOT_CHANGED,
                    "New password must differ from the current password"
            );
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        tokenRepository.delete(reset);
        refreshTokenService.revokeAll(user.getId());
    }
}
