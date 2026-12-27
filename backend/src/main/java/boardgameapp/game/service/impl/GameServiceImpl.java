package boardgameapp.game.service.impl;

import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.game.dto.GameRequestDto;
import boardgameapp.game.dto.GameResponseDto;
import boardgameapp.game.mapper.GameMapper;
import boardgameapp.game.model.Game;
import boardgameapp.game.model.GameVisibility;
import boardgameapp.game.repository.GameRepository;
import boardgameapp.game.service.GameService;
import boardgameapp.user.model.User;
import boardgameapp.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class GameServiceImpl implements GameService {
    private final GameRepository gameRepository;
    private final UserService userService;
    private final GameMapper gameMapper;

    @Override
    public GameResponseDto findGameById(Long id) {
        return gameMapper.toDto(getAccessibleGameById(id));
    }

    @Override
    public Game getAccessibleGameById(Long id) {
        Long userId = userService.getCurrentUser().getId();
        return gameRepository.findAccessibleGame(
                id,
                userId,
                GameVisibility.PUBLIC
        ).orElseThrow(
                () -> new EntityNotFoundException(
                        "Can't find game by id: " + id
                )
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Page<GameResponseDto> findAll(Pageable pageable) {
        return gameRepository
                .findAllByVisibility(GameVisibility.PUBLIC, pageable)
                .map(gameMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<GameResponseDto> search(String title, Pageable pageable) {
        return gameRepository
                .findAllByVisibilityAndTitleContainingIgnoreCase(
                        GameVisibility.PUBLIC,
                        title.trim(),
                        pageable
                )
                .map(gameMapper::toDto);
    }

    @Override
    public Game createPrivateGame(GameRequestDto requestDto, MultipartFile file, User user) {
        Game game = gameMapper.toEntity(requestDto);
        game.setVisibility(GameVisibility.PRIVATE);
        game.setCreatedBy(user);
        //game.setImageUrl(service with image);
        return gameRepository.save(game);
    }

}
