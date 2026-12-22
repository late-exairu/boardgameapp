package boardgameapp.auth;

import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.model.RefreshToken;
import boardgameapp.auth.repository.RefreshTokenRepository;
import boardgameapp.auth.service.AuthService;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.security.RefreshTokenGenerator;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class RefreshTokenIntegrationTest {
    @Autowired private AuthService auth;
    @Autowired private UserRepository users;
    @Autowired private RefreshTokenService service;
    @Autowired private RefreshTokenRepository tokens;
    @Autowired private RefreshTokenGenerator generator;
    @Autowired private EntityManager entityManager;

    @Test
    void separateLoginsCreateIndependentTokenFamiliesForSameUser() {
        UserRegistrationRequestDto request = new UserRegistrationRequestDto();
        request.setEmail("sessions@example.com");
        request.setNickname("player1");
        request.setPassword("test-password");
        auth.register(request);
        User user = users.findUserByEmail(request.getEmail()).orElseThrow();

        String first = service.create(user).refreshToken();
        String second = service.create(user).refreshToken();
        tokens.flush();
        entityManager.clear();

        RefreshToken firstToken = tokens.findByTokenHash(generator.hash(first)).orElseThrow();
        RefreshToken secondToken = tokens.findByTokenHash(generator.hash(second)).orElseThrow();
        assertThat(firstToken.getUser().getId()).isEqualTo(user.getId());
        assertThat(secondToken.getUser().getId()).isEqualTo(user.getId());
        assertThat(firstToken.getFamilyId()).isNotNull().isNotEqualTo(secondToken.getFamilyId());
        assertThat(tokens.findByTokenHash(first)).isEmpty();
    }
}
