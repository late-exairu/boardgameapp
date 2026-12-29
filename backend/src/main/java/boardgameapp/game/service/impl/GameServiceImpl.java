package boardgameapp.game.service.impl;

import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.storage.FileStorageService;
import boardgameapp.common.storage.ImageProcessingService;
import boardgameapp.game.dto.GameRequestDto;
import boardgameapp.game.dto.GameResponseDto;
import boardgameapp.game.mapper.GameMapper;
import boardgameapp.game.model.Game;
import boardgameapp.game.model.GameVisibility;
import boardgameapp.game.repository.GameRepository;
import boardgameapp.game.service.GameService;
import boardgameapp.user.model.User;
import boardgameapp.user.service.CurrentUserProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class GameServiceImpl implements GameService {
    private final GameRepository gameRepository;
    private final CurrentUserProvider currentUserProvider;
    private final GameMapper gameMapper;
    private final FileStorageService fileStorageService;
    private final ImageProcessingService imageProcessingService;

    @Override
    public GameResponseDto findGameById(Long id) {
        return gameMapper.toDto(getAccessibleGameById(id));
    }

    @Override
    public Game getAccessibleGameById(Long id) {
        Long userId = currentUserProvider.getCurrentUser().getId();
        return gameRepository.findAccessibleGame(
                id,
                userId,
                GameVisibility.PUBLIC
        ).orElseThrow(
                () -> new EntityNotFoundException(
                        ErrorCode.GAME_NOT_FOUND,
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
        Game savedGame = gameRepository.save(game);
        if (file != null && !file.isEmpty()) {
            saveGameImage(savedGame, file);
        }
        return savedGame;
    }

    @Override
    @Transactional(readOnly = true)
    public Resource getGameImage(Long gameId) {
        Game game = getAccessibleGameById(gameId);

        if (game.getImageUrl() == null) {
            throw new EntityNotFoundException(
                    ErrorCode.GAME_IMAGE_NOT_FOUND,
                    "Game image not found"
            );
        }

        return fileStorageService.loadGameImage(game.getId());
    }

    private void saveGameImage(Game game, MultipartFile file) {
        byte[] image = imageProcessingService.processGameImage(file);

        fileStorageService.saveGameImage(game.getId(), image);

        game.setImageUrl(buildGameImageUrl(game));
    }

    private String buildGameImageUrl(Game game) {
        return "/games/" + game.getId() + "/image";
    }

}
