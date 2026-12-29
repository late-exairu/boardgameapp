package boardgameapp.user.mapper;

import boardgameapp.common.mapper.MapperConfig;
import boardgameapp.user.dto.UserProfileResponseDto;
import boardgameapp.user.dto.UserPublicProfileResponseDto;
import boardgameapp.user.dto.UserUpdateRequestDto;
import boardgameapp.user.model.User;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(config = MapperConfig.class)
public interface UserMapper {

    UserProfileResponseDto toProfileDto(User user);

    UserPublicProfileResponseDto toPublicProfileDto(User user);

    @BeanMapping(
            nullValuePropertyMappingStrategy =
                    NullValuePropertyMappingStrategy.IGNORE
    )
    void updateUserFromDto(
            UserUpdateRequestDto requestDto,
            @MappingTarget User user
    );
}
