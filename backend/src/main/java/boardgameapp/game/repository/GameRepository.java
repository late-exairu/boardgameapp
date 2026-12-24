package boardgameapp.game.repository;

import boardgameapp.game.model.Game;
import boardgameapp.game.model.GameVisibility;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GameRepository extends JpaRepository<Game, Long> {

    @Query("""
        SELECT g FROM Game g
        WHERE g.id = :gameId
        AND (g.visibility = :visibility OR g.createdBy.id = :userId)
            """)
    Optional<Game> findAccessibleGame(
            @Param("gameId") Long gameId,
            @Param("userId") Long userId,
            @Param("visibility") GameVisibility visibility
    );

    Page<Game> findAllByVisibility(
            GameVisibility visibility,
            Pageable pageable
    );

    Page<Game> findAllByVisibilityAndTitleContainingIgnoreCase(
            GameVisibility visibility,
            String title,
            Pageable pageable
    );
}
