package boardgameapp.mapper;

import boardgameapp.config.MapperConfig;
import boardgameapp.dto.user.UserRegistrationRequestDto;
import boardgameapp.dto.user.UserResponseDto;
import boardgameapp.model.Role;
import boardgameapp.model.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.Set;

@Mapper(config = MapperConfig.class)
public interface UserMapper {

    UserResponseDto toDto(User user);

    @Mapping(target = "roles", source = "roles")
    User toEntity(UserRegistrationRequestDto registerRequestDto, Set<Role> roles);
}
