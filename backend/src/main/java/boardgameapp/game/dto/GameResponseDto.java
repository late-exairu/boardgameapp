package boardgameapp.game.dto;

import boardgameapp.game.model.GameVisibility;

public record GameResponseDto(
        Long id,
        String title,
        Integer minPlayers,
        Integer maxPlayers,
        Integer playTime,
        String imageUrl,
        GameVisibility visibility
) {
}
