package boardgameapp.mapper;

import boardgameapp.config.MapperConfig;
import boardgameapp.dto.user.*;
import boardgameapp.model.Role;
import boardgameapp.model.User;
import org.mapstruct.*;

import java.util.Set;

@Mapper(config = MapperConfig.class)
public interface UserMapper {

    UserResponseDto toDto(User user);

    UserProfileResponseDto toProfileDto(User user);

    UserPublicProfileResponseDto toPublicProfileDto(User user);

    @Mapping(target = "roles", source = "roles")
    User toEntity(
            UserRegistrationRequestDto registerRequestDto,
            Set<Role> roles
    );

    @BeanMapping(
            nullValuePropertyMappingStrategy =
                    NullValuePropertyMappingStrategy.IGNORE
    )
    void updateUserFromDto(
            UserUpdateRequestDto requestDto,
            @MappingTarget User user
    );
}
