package boardgameapp.mapper;

import boardgameapp.config.MapperConfig;
import boardgameapp.dto.user.UserResponseDto;
import boardgameapp.model.User;
import org.mapstruct.Mapper;

@Mapper(config = MapperConfig.class)
public interface UserMapper {

    UserResponseDto toDto(User user);
}
