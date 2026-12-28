package boardgameapp.auth;

import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.auth.model.RefreshToken;
import boardgameapp.auth.repository.RefreshTokenRepository;
import boardgameapp.auth.service.AuthService;
import boardgameapp.security.RefreshTokenGenerator;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Each HTTP request must commit independently so replay detection survives a 401.
@SpringBootTest
@AutoConfigureMockMvc
class SessionIntegrationTest {
    private static final String PASSWORD = "test-password";
    private static final String REFRESH = "refreshToken";

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper json;
    @Autowired private AuthService auth;
    @Autowired private RefreshTokenRepository tokens;
    @Autowired private RefreshTokenGenerator generator;
    @Autowired private TransactionTemplate transactions;

    private String email;

    @BeforeEach
    void setUp() {
        email = registerUser();
    }

    @Test
    void refreshRotatesCookiePreservesDeadlineAndIssuesUsableJwt() throws Exception {
        Session original = login(email);
        RefreshToken before = stored(original);
        Session next = sessionFrom(refresh(original));

        assertThat(next.refresh().getValue()).isNotEqualTo(original.refresh().getValue());
        assertThat(stored(original).isRevoked()).isTrue();
        RefreshToken replacement = stored(next);
        assertThat(replacement.getFamilyId()).isEqualTo(before.getFamilyId());
        assertThat(replacement.getExpiresAt()).isEqualTo(before.getExpiresAt());
        assertThat(replacement.isRevoked()).isFalse();
        mvc.perform(get("/users/me").header(HttpHeaders.AUTHORIZATION, next.bearer()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
    }

    @Test
    void replayRevokesReplacementButLeavesOtherDeviceSignedIn() throws Exception {
        Session first = login(email);
        Session otherDevice = login(email);
        Session replacement = sessionFrom(refresh(first));

        refresh(first).andExpect(status().isUnauthorized());
        assertThat(stored(replacement).isRevoked()).isTrue();
        refresh(replacement).andExpect(status().isUnauthorized());
        refresh(otherDevice).andExpect(status().isOk());
    }

    @Test
    void concurrentRefreshesCanOnlyIssueOneReplacement() throws Exception {
        Session first = login(email);
        CyclicBarrier start = new CyclicBarrier(2);
        Callable<Integer> attempt = () -> {
            var request = withCsrf(post("/auth/refresh"))
                    .cookie(new Cookie(REFRESH, first.refresh().getValue()));
            start.await(10, TimeUnit.SECONDS);
            return mvc.perform(request).andReturn().getResponse().getStatus();
        };
        try (var executor = Executors.newFixedThreadPool(2)) {
            var left = executor.submit(attempt);
            var right = executor.submit(attempt);
            assertThat(java.util.List.of(left.get(15, TimeUnit.SECONDS),
                    right.get(15, TimeUnit.SECONDS))).containsExactlyInAnyOrder(200, 401);
        }
    }

    @Test
    void missingOrUnknownRefreshCookieIsUnauthorized() throws Exception {
        mvc.perform(withCsrf(post("/auth/refresh")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.token").doesNotExist());
        mvc.perform(withCsrf(post("/auth/refresh")).cookie(new Cookie(REFRESH, "unknown")))
                .andExpect(status().isUnauthorized())
                .andExpect(cookie().doesNotExist(REFRESH));
    }

    @Test
    void expiredCookieCannotIssueNewTokens() throws Exception {
        Session session = login(email);
        transactions.executeWithoutResult(tx -> stored(session).setExpiresAt(
                Instant.now().minusSeconds(60)));

        refresh(session).andExpect(status().isUnauthorized())
                .andExpect(cookie().doesNotExist(REFRESH));
    }

    @Test
    void missingCsrfDoesNotConsumeOrRevokeSession() throws Exception {
        Session session = login(email);
        for (String path : new String[]{"/auth/refresh", "/auth/logout", "/auth/logout-all"}) {
            mvc.perform(post(path).cookie(session.refresh())
                            .header(HttpHeaders.AUTHORIZATION, session.bearer()))
                    .andExpect(status().isForbidden());
        }
        refresh(session).andExpect(status().isOk());
    }

    @Test
    void logoutIsIdempotentAndOnlyRevokesCurrentDevice() throws Exception {
        Session first = login(email);
        Session second = login(email);
        mvc.perform(withCsrf(post("/auth/logout")).cookie(first.refresh()))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge(REFRESH, 0))
                .andExpect(cookie().path(REFRESH, "/auth"));
        mvc.perform(withCsrf(post("/auth/logout")))
                .andExpect(status().isNoContent());
        refresh(first).andExpect(status().isUnauthorized());
        refresh(second).andExpect(status().isOk());
    }

    @Test
    void logoutAllRequiresJwtAndOnlyRevokesItsOwnersSessions() throws Exception {
        Session first = login(email);
        Session second = login(email);
        Session otherUser = login(registerUser());
        mvc.perform(withCsrf(post("/auth/logout-all")).cookie(first.refresh()))
                .andExpect(status().isUnauthorized());
        assertThat(stored(first).isRevoked()).isFalse();

        mvc.perform(withCsrf(post("/auth/logout-all"))
                        .header(HttpHeaders.AUTHORIZATION, first.bearer()))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge(REFRESH, 0));
        refresh(first).andExpect(status().isUnauthorized());
        refresh(second).andExpect(status().isUnauthorized());
        refresh(otherUser).andExpect(status().isOk());
    }

    @Test
    void onlySuccessfulPasswordChangeRevokesAllSessions() throws Exception {
        Session first = login(email);
        Session second = login(email);
        changePassword(first, "wrong-password")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_CURRENT_PASSWORD"));
        assertThat(stored(first).isRevoked()).isFalse();
        assertThat(stored(second).isRevoked()).isFalse();

        changePassword(first, PASSWORD).andExpect(status().isNoContent())
                .andExpect(cookie().maxAge(REFRESH, 0));
        refresh(first).andExpect(status().isUnauthorized());
        refresh(second).andExpect(status().isUnauthorized());
    }

    @Test
    void passwordChangePersistsAndRejectsOldPassword() throws Exception {
        Session session = login(email);
        changePassword(session, PASSWORD).andExpect(status().isNoContent());
        loginWithPassword(email, PASSWORD).andExpect(status().isUnauthorized());
        sessionFrom(loginWithPassword(email, "changed-password"));
    }

    private ResultActions changePassword(Session session, String current) throws Exception {
        return mvc.perform(withCsrf(patch("/users/me/password"))
                .header(HttpHeaders.AUTHORIZATION, session.bearer())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of(
                        "currentPassword", current, "newPassword", "changed-password"))));
    }

    private String registerUser() {
        String name = "user" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        UserRegistrationRequestDto request = new UserRegistrationRequestDto();
        request.setNickname(name);
        request.setEmail(name + "@example.com");
        request.setPassword(PASSWORD);
        auth.register(request);
        return request.getEmail();
    }

    private Session login(String address) throws Exception {
        return sessionFrom(loginWithPassword(address, PASSWORD));
    }

    private ResultActions loginWithPassword(String address, String password) throws Exception {
        return mvc.perform(withCsrf(post("/auth/login"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", address, "password", password))));
    }

    private ResultActions refresh(Session session) throws Exception {
        return mvc.perform(withCsrf(post("/auth/refresh")).cookie(session.refresh()));
    }

    private Session sessionFrom(ResultActions actions) throws Exception {
        MockHttpServletResponse response = actions.andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(jsonPath("$.refreshTokenResult").doesNotExist())
                .andExpect(cookie().httpOnly(REFRESH, true))
                .andExpect(cookie().path(REFRESH, "/auth"))
                .andReturn().getResponse();
        Cookie refresh = response.getCookie(REFRESH);
        assertThat(refresh.getMaxAge()).isPositive();
        assertThat(refresh.getAttribute("SameSite")).isEqualTo("Lax");
        assertThat(response.getContentAsString()).doesNotContain(refresh.getValue());
        return new Session("Bearer " + json.readTree(response.getContentAsString())
                .get("token").asString(), refresh);
    }

    private RefreshToken stored(Session session) {
        String hash = generator.hash(session.refresh().getValue());
        return transactions.execute(tx -> tokens.findByTokenHash(hash).orElseThrow());
    }

    private MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request)
            throws Exception {
        Cookie csrf = mvc.perform(get("/auth/csrf")).andExpect(status().isNoContent())
                .andExpect(cookie().exists("XSRF-TOKEN"))
                .andReturn().getResponse().getCookie("XSRF-TOKEN");
        return request.cookie(csrf).header("X-XSRF-TOKEN", csrf.getValue());
    }

    private record Session(String bearer, Cookie refresh) {
    }
}
