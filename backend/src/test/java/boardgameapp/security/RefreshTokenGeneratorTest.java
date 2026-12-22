package boardgameapp.security;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

class RefreshTokenGeneratorTest {
    private final RefreshTokenGenerator generator =
            new RefreshTokenGenerator();

    @Test
    void generate_ShouldReturnDifferentTokens() {
        String first = generator.generate();
        String second = generator.generate();

        assertNotEquals(first, second);
    }

    @Test
    void generate_ShouldReturnTokenWithCorrectLength() {
        String token = generator.generate();

        assertEquals(43, token.length());
    }

    @Test
    void hash_ShouldReturnSameHashForSameToken() {
        String token = generator.generate();

        assertEquals(generator.hash(token), generator.hash(token));
    }

    @Test
    void hash_ShouldReturn64Characters() {
        String token = generator.generate();

        assertEquals(64, generator.hash(token).length());
    }
}