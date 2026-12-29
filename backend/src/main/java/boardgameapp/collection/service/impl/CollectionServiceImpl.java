package boardgameapp.collection.service.impl;

import boardgameapp.collection.model.UserGame;
import boardgameapp.collection.repository.CollectionRepository;
import boardgameapp.collection.service.CollectionService;
import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.exception.GameAlreadyInCollectionException;
import boardgameapp.game.dto.GameRequestDto;
import boardgameapp.game.dto.GameResponseDto;
import boardgameapp.game.mapper.GameMapper;
import boardgameapp.game.model.Game;
import boardgameapp.game.service.GameService;
import boardgameapp.user.model.User;
import boardgameapp.user.service.CurrentUserProvider;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class CollectionServiceImpl implements CollectionService {
    private final CollectionRepository collectionRepository;
    private final GameService gameService;
    private final CurrentUserProvider currentUserProvider;
    private final GameMapper gameMapper;

    @Override
    @Transactional
    public GameResponseDto addGame(Long gameId) {
        User user = currentUserProvider.getCurrentUser();
        Game game = gameService.getAccessibleGameById(gameId);

        if (collectionRepository.existsByUserIdAndGameId(
                user.getId(), gameId
        )) {
            throw new GameAlreadyInCollectionException(
                    "Game is already in your collection"
            );
        }

        return saveToCollection(user, game);
    }

    @Override
    @Transactional
    public GameResponseDto addManualGame(GameRequestDto requestDto, MultipartFile file) {
        User user = currentUserProvider.getCurrentUser();
        Game game = gameService.createPrivateGame(requestDto, file, user);
        return saveToCollection(user, game);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<GameResponseDto> getMyCollection(Pageable pageable) {
        Long id = currentUserProvider.getCurrentUser().getId();

        return collectionRepository.findAllByUserId(id, pageable)
                .map(c -> gameMapper.toDto(c.getGame()));
    }

    @Override
    @Transactional
    public void removeGame(Long gameId) {
        Long userId = currentUserProvider.getCurrentUser().getId();
        UserGame userGame = collectionRepository.findByUserIdAndGameId(userId, gameId).orElseThrow(
                () -> new EntityNotFoundException(
                        ErrorCode.GAME_NOT_FOUND,
                        "Can't find game in your collection."
                )
        );
        collectionRepository.delete(userGame);
    }

    private GameResponseDto saveToCollection(User user, Game game) {
        UserGame userGame = new UserGame();
        userGame.setUser(user);
        userGame.setGame(game);
        userGame.setAddedAt(Instant.now());

        collectionRepository.save(userGame);

        return gameMapper.toDto(game);
    }
}
