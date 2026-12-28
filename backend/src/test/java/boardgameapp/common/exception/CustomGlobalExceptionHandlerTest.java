package boardgameapp.common.exception;

import boardgameapp.collection.controller.CollectionController;
import boardgameapp.collection.service.CollectionService;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CustomGlobalExceptionHandlerTest {
    private final CollectionService service = mock(CollectionService.class);
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new CollectionController(service))
            .setControllerAdvice(new CustomGlobalExceptionHandler())
            .build();

    @Test
    void duplicateGameReturnsConflict() throws Exception {
        when(service.addGame(1L)).thenThrow(
                new GameAlreadyInCollectionException("Game is already in your collection")
        );
        assertCollectionConflict();
    }

    @Test
    void databaseConflictReturnsSameCode() throws Exception {
        ConstraintViolationException cause = mock(ConstraintViolationException.class);
        when(cause.getConstraintName()).thenReturn("users_games.uk_users_games_user_game");
        when(service.addGame(1L)).thenThrow(new DataIntegrityViolationException("Duplicate", cause));
        assertCollectionConflict();
    }

    private void assertCollectionConflict() throws Exception {
        mvc.perform(post("/collections/me/games/1"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.code").value("GAME_ALREADY_IN_COLLECTION"))
                .andExpect(jsonPath("$.message").value("Game is already in your collection"));
    }

    @Test
    void unexpectedErrorDoesNotExposeInternalDetails() throws Exception {
        when(service.addGame(1L)).thenThrow(new IllegalStateException("Internal details"));
        mvc.perform(post("/collections/me/games/1"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("INTERNAL_SERVER_ERROR"))
                .andExpect(jsonPath("$.message").value("Internal server error"));
    }
}
