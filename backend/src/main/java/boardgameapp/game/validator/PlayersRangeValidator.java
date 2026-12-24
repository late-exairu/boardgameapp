package boardgameapp.game.validator;

import boardgameapp.game.dto.GameRequestDto;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class PlayersRangeValidator
        implements ConstraintValidator<ValidPlayersRange, GameRequestDto> {

    @Override
    public boolean isValid(
            GameRequestDto dto,
            ConstraintValidatorContext context
    ) {
        if (dto == null) {
            return true;
        }

        Integer minPlayers = dto.getMinPlayers();
        Integer maxPlayers = dto.getMaxPlayers();

        if (minPlayers == null || maxPlayers == null) {
            return true;
        }

        return minPlayers <= maxPlayers;
    }
}
