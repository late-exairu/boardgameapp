package boardgameapp.game.mapper;

import boardgameapp.common.mapper.MapperConfig;
import boardgameapp.game.dto.GameRequestDto;
import boardgameapp.game.dto.GameResponseDto;
import boardgameapp.game.model.Game;
import org.mapstruct.Mapper;

@Mapper(config = MapperConfig.class)
public interface GameMapper {

    GameResponseDto toDto(Game game);

    Game toEntity(GameRequestDto requestDto);

}
