package boardgameapp.collection.repository;

import boardgameapp.collection.model.UserGame;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CollectionRepository extends JpaRepository<UserGame, Long> {
    boolean existsByUserIdAndGameId(Long userId, Long gameId);

    @EntityGraph(attributePaths = "game")
    Page<UserGame> findAllByUserId(Long userId, Pageable pageable);

    Optional<UserGame> findByUserIdAndGameId(Long userId, Long gameId);
}
