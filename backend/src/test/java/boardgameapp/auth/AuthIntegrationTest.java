package boardgameapp.auth;

import boardgameapp.auth.dto.UserLoginRequestDto;
import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.service.AuthService;
import boardgameapp.common.exception.RegistrationException;
import boardgameapp.user.model.Role;
import boardgameapp.user.model.RoleName;
import boardgameapp.user.model.User;
import boardgameapp.user.repository.RoleRepository;
import boardgameapp.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import java.security.Principal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@Import(AuthIntegrationTest.ProtectedEndpoint.class)
class AuthIntegrationTest {
    private static final String EMAIL = "player@example.com";
    private static final String PASSWORD = "test-password";
    private static final String PROFILE = "/test-only/profile";

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper json;
    @Autowired private AuthService auth;
    @Autowired private UserRepository users;
    @Autowired private RoleRepository roles;
    @Autowired private PasswordEncoder encoder;

    @RestController
    static class ProtectedEndpoint {
        @GetMapping(PROFILE)
        String profile(Principal principal) {
            return principal.getName();
        }
    }

    @Test
    void migrationsSeedBothRoles() {
        assertThat(roles.findAll()).extracting(Role::getRoleName)
                .contains(RoleName.ADMIN, RoleName.USER);
    }

    @Test
    void registrationPersistsHashedPasswordAndReturnsPublicFields() throws Exception {
        mvc.perform(postWithCsrf("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(registration())))
                .andExpect(status().is2xxSuccessful())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.nickname").value("player"))
                .andExpect(jsonPath("$.email").value(EMAIL))
                .andExpect(jsonPath("$.password").doesNotExist());

        User saved = users.findUserByEmail(EMAIL).orElseThrow();
        assertThat(saved.getPassword()).isNotEqualTo(PASSWORD);
        assertThat(encoder.matches(PASSWORD, saved.getPassword())).isTrue();
        assertThat(saved.getRoles()).hasSize(1);
        assertThat(saved.isEnabled()).isTrue();
    }

    @Test
    void duplicateEmailIsRejected() {
        auth.register(registration());
        UserRegistrationRequestDto duplicate = registration();
        duplicate.setNickname("another-player");
        assertThatThrownBy(() -> auth.register(duplicate))
                .isInstanceOf(RegistrationException.class);
        assertThat(users.count()).isEqualTo(1);
    }

    @ParameterizedTest
    @CsvSource({"bad-email,player,test-password", "player@example.com,' ',test-password",
            "player@example.com,player,short"})
    void invalidRegistrationDoesNotCreateUser(String email, String nickname, String password)
            throws Exception {
        UserRegistrationRequestDto request = registration();
        request.setEmail(email);
        request.setNickname(nickname);
        request.setPassword(password);
        mvc.perform(postWithCsrf("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").isNotEmpty());
        assertThat(users.count()).isZero();
    }

    @Test
    void loginTokenAuthenticatesOnlyTheRequestThatCarriesIt() throws Exception {
        auth.register(registration());
        String response = mvc.perform(postWithCsrf("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(login(EMAIL, PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn().getResponse().getContentAsString();
        String token = json.readTree(response).get("token").asString();

        mvc.perform(get(PROFILE).header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().string(EMAIL));
        mvc.perform(get(PROFILE))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTHENTICATION_REQUIRED"))
                .andExpect(jsonPath("$.message")
                        .value("Authentication is required"));
    }

    @ParameterizedTest
    @CsvSource({"player@example.com,wrong-password", "unknown@example.com,test-password"})
    void loginRejectsWrongCredentials(String email, String password) {
        auth.register(registration());
        assertThatThrownBy(() -> auth.login(login(email, password)))
                .isInstanceOf(BadCredentialsException.class);
    }

    @ParameterizedTest
    @CsvSource({"player@example.com,anotherplayer,EMAIL_TAKEN",
            "other@example.com,player,NICKNAME_TAKEN"})
    void registrationConflictReturnsErrorCode(String email, String nickname, String code)
            throws Exception {
        auth.register(registration());
        UserRegistrationRequestDto duplicate = registration();
        duplicate.setEmail(email);
        duplicate.setNickname(nickname);

        mvc.perform(postWithCsrf("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.code").value(code))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void invalidTokenReturnsErrorCode() throws Exception {
        mvc.perform(get(PROFILE).header("Authorization", "Bearer invalid"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_TOKEN"));
    }

    @Test
    void invalidLoginReturnsErrorCode() throws Exception {
        mvc.perform(postWithCsrf("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(login(EMAIL, PASSWORD))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void deletedUserCannotLogIn() {
        auth.register(registration());
        users.delete(users.findUserByEmail(EMAIL).orElseThrow());
        users.flush();
        assertThat(users.findUserByEmail(EMAIL)).isEmpty();
        assertThatThrownBy(() -> auth.login(login(EMAIL, PASSWORD)))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void registrationRejectsCookieWithoutCsrfHeader() throws Exception {
        mvc.perform(post("/auth/register")
                        .cookie(csrfCookie())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(registration())))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
        assertThat(users.findUserByEmail(EMAIL)).isEmpty();
    }

    @Test
    void loginRejectsMismatchedCsrfHeader() throws Exception {
        auth.register(registration());
        mvc.perform(post("/auth/login")
                        .cookie(csrfCookie())
                        .header("X-XSRF-TOKEN", "incorrect")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(login(EMAIL, PASSWORD))))
                .andExpect(status().isForbidden())
                .andExpect(cookie().doesNotExist("refreshToken"));
    }

    private MockHttpServletRequestBuilder postWithCsrf(String path) throws Exception {
        Cookie csrf = csrfCookie();
        return post(path).cookie(csrf).header("X-XSRF-TOKEN", csrf.getValue());
    }

    private Cookie csrfCookie() throws Exception {
        return mvc.perform(get("/auth/csrf"))
                .andExpect(status().isNoContent())
                .andExpect(cookie().exists("XSRF-TOKEN"))
                .andExpect(cookie().httpOnly("XSRF-TOKEN", false))
                .andReturn().getResponse().getCookie("XSRF-TOKEN");
    }

    private UserRegistrationRequestDto registration() {
        UserRegistrationRequestDto request = new UserRegistrationRequestDto();
        request.setEmail(EMAIL);
        request.setNickname("player");
        request.setPassword(PASSWORD);
        return request;
    }

    private UserLoginRequestDto login(String email, String password) {
        UserLoginRequestDto request = new UserLoginRequestDto();
        request.setEmail(email);
        request.setPassword(password);
        return request;
    }
}
