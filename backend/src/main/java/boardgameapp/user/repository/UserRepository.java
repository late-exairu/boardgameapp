package boardgameapp.user.repository;

import boardgameapp.user.model.User;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.email = :email")
    Optional<User> findForPasswordReset(@Param("email") String email);

    @EntityGraph(attributePaths = "roles")
    Optional<User> findUserByEmail(String email);

    Optional<User> findUserByNickname(String nickname);

    boolean existsByNicknameAndIdNot(String nickname, Long id);

    boolean existsUserByEmail(String email);

    boolean existsUserByNickname(String nickname);
}
