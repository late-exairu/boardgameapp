package boardgameapp.repository;

import boardgameapp.model.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    @EntityGraph(attributePaths = "roles")
    Optional<User> findUserByEmail(String email);

    boolean existsUserByEmail(String email);
    boolean existsUserByNickname(String nickname);
}
