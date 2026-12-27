package boardgameapp.collection.service;

import boardgameapp.game.dto.GameRequestDto;
import boardgameapp.game.dto.GameResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface CollectionService {
    GameResponseDto addGame(Long gameId);

    GameResponseDto addManualGame(
            GameRequestDto requestDto,
            MultipartFile file
    );

    Page<GameResponseDto> getMyCollection(Pageable pageable);

    void removeGame(Long gameId);
}
