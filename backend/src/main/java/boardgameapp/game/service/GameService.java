package boardgameapp.game.service;

import boardgameapp.game.dto.GameRequestDto;
import boardgameapp.game.dto.GameResponseDto;
import boardgameapp.game.model.Game;
import boardgameapp.user.model.User;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface GameService {
    GameResponseDto findGameById(Long id);

    Game getAccessibleGameById(Long id);

    Page<GameResponseDto> findAll(Pageable pageable);

    Page<GameResponseDto> search(String title, Pageable pageable);

    Game createPrivateGame(GameRequestDto requestDto, MultipartFile file, User user);

    Resource getGameImage(Long gameId);
}
