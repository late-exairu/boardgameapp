package boardgameapp.mapper;

import boardgameapp.config.MapperConfig;
import boardgameapp.dto.user.UserProfileResponseDto;
import boardgameapp.dto.user.UserPublicProfileResponseDto;
import boardgameapp.dto.user.UserRegistrationRequestDto;
import boardgameapp.dto.user.UserResponseDto;
import boardgameapp.dto.user.UserUpdateRequestDto;
import boardgameapp.model.Role;
import boardgameapp.model.User;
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
