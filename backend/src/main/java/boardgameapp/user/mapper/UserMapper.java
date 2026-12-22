package boardgameapp.user.mapper;

import boardgameapp.auth.dto.UserRegistrationRequestDto;
import boardgameapp.config.MapperConfig;
import boardgameapp.user.dto.UserProfileResponseDto;
import boardgameapp.user.dto.UserPublicProfileResponseDto;
import boardgameapp.user.dto.UserResponseDto;
import boardgameapp.user.dto.UserUpdateRequestDto;
import boardgameapp.user.model.Role;
import boardgameapp.user.model.User;
import java.util.Set;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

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
