package boardgameapp.auth;

import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.model.PasswordResetToken;
import boardgameapp.auth.repository.PasswordResetTokenRepository;
import boardgameapp.auth.service.AuthService;
import boardgameapp.auth.service.RefreshTokenService;
import boardgameapp.security.RefreshTokenGenerator;
import boardgameapp.user.repository.UserRepository;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PasswordResetIntegrationTest {
    private static final String FORGOT = "/auth/forgot-password";
    private static final String RESET = "/auth/reset-password";
    private final BlockingQueue<SimpleMailMessage> inbox = new LinkedBlockingQueue<>();

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper json;
    @Autowired private AuthService auth;
    @Autowired private UserRepository users;
    @Autowired private PasswordResetTokenRepository tokens;
    @Autowired private RefreshTokenService sessions;
    @Autowired private RefreshTokenGenerator generator;
    @Autowired private PasswordEncoder encoder;
    @MockitoBean private JavaMailSender mail;

    @BeforeEach
    void captureMail() {
        doAnswer(call -> {
            inbox.add(call.getArgument(0));
            return null;
        }).when(mail).send(any(SimpleMailMessage.class));
    }

    @Test
    void resetChangesPasswordOnceAndRevokesSessions() throws Exception {
        String email = register("resetuser");
        var user = users.findUserByEmail(email).orElseThrow();
        String session = sessions.create(user).refreshToken();
        String token = requestLink(email);
        assertThat(stored(token).getTokenHash()).isNotEqualTo(token);

        reset(token, "short").andExpect(status().isBadRequest());
        reset(token, "new-password").andExpect(status().isNoContent())
                .andExpect(cookie().maxAge("refreshToken", 0));
        reset(token, "replayed-password").andExpect(status().isBadRequest());
        assertThat(sessions.rotate(session)).isEmpty();
        assertThat(encoder.matches("new-password",
                users.findUserByEmail(email).orElseThrow().getPassword())).isTrue();
    }

    @Test
    void replacingLinkInvalidatesPreviousTokenAndExpiredLinkFails() throws Exception {
        String email = register("expireduser");
        String first = requestLink(email);
        PasswordResetToken record = stored(first);
        record.setRequestedAt(Instant.now().minusSeconds(120));
        tokens.saveAndFlush(record);
        String second = requestLink(email);
        reset(first, "new-password").andExpect(status().isBadRequest());
        record = stored(second);
        record.setExpiresAt(Instant.now().minusSeconds(5));
        tokens.saveAndFlush(record);
        reset(second, "new-password").andExpect(status().isBadRequest());
        assertThat(encoder.matches("test-password",
                users.findUserByEmail(email).orElseThrow().getPassword())).isTrue();
    }

    @Test
    void unknownEmailGetsSameResponseAndFormsRequireCsrf() throws Exception {
        request("unknown@example.com").andExpect(status().isAccepted());
        mvc.perform(get(RESET + ".html")).andExpect(status().isOk());
        mvc.perform(post(FORGOT)).andExpect(status().isForbidden());
        mvc.perform(post(RESET)).andExpect(status().isForbidden());
        reset("invalid", "new-password").andExpect(status().isBadRequest());
    }

    private PasswordResetToken stored(String token) {
        return tokens.findAll().stream()
                .filter(row -> row.getTokenHash().equals(generator.hash(token)))
                .findFirst().orElseThrow();
    }

    private String register(String name) {
        UserRegistrationRequestDto dto = new UserRegistrationRequestDto();
        dto.setNickname(name);
        dto.setEmail(name + "@example.com");
        dto.setPassword("test-password");
        auth.register(dto);
        return dto.getEmail();
    }

    private ResultActions request(String email) throws Exception {
        return mvc.perform(post(FORGOT).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email))));
    }

    private String requestLink(String email) throws Exception {
        request(email).andExpect(status().isAccepted());
        SimpleMailMessage message = inbox.poll(5, TimeUnit.SECONDS);
        assertThat(message).isNotNull();
        assertThat(message.getTo()).containsExactly(email);
        assertThat(message.getText()).contains("https://example.test/api/auth/reset-password.html#token=");
        return message.getText().split("#token=")[1].lines().findFirst().orElseThrow();
    }

    private ResultActions reset(String token, String password) throws Exception {
        return mvc.perform(post(RESET).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("token", token, "newPassword", password))));
    }
}
