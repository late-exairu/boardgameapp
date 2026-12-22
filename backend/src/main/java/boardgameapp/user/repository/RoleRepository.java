package boardgameapp.user.repository;

import boardgameapp.user.model.Role;
import boardgameapp.user.model.RoleName;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByRoleName(RoleName name);
}
