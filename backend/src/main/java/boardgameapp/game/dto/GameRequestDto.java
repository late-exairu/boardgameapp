package boardgameapp.game.dto;

import boardgameapp.game.validator.ValidPlayersRange;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@ValidPlayersRange
public class GameRequestDto {
    @NotBlank
    @Size(max = 255)
    private String title;
    @Positive
    private Integer minPlayers;
    @Positive
    private Integer maxPlayers;
    @Positive
    private Integer playTime;
}
