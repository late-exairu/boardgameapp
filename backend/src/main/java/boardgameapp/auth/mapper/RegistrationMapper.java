package boardgameapp.auth.mapper;

import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.common.mapper.MapperConfig;
import boardgameapp.user.dto.UserResponseDto;
import boardgameapp.user.model.Role;
import boardgameapp.user.model.User;
import java.util.Set;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = MapperConfig.class)
public interface RegistrationMapper {

    UserResponseDto toDto(User user);

    @Mapping(target = "roles", source = "roles")
    User toEntity(
            UserRegistrationRequestDto registerRequestDto,
            Set<Role> roles
    );
}
