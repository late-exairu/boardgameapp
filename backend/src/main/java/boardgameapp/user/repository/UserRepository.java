package boardgameapp.user.repository;

import boardgameapp.user.model.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    @EntityGraph(attributePaths = "roles")
    Optional<User> findUserByEmail(String email);

    Optional<User> findUserByNickname(String nickname);

    boolean existsByNicknameAndIdNot(String nickname, Long id);

    boolean existsUserByEmail(String email);

    boolean existsUserByNickname(String nickname);
}
