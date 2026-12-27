package boardgameapp.collection.controller;

import boardgameapp.collection.service.CollectionService;
import boardgameapp.game.dto.GameRequestDto;
import boardgameapp.game.dto.GameResponseDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/collections")
@RequiredArgsConstructor
@Tag(
        name = "Collection API",
        description = "Personal game collection management"
)
public class CollectionController {
    private final CollectionService collectionService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(
            summary = "Get my collection",
            description = "Returns a page of games from the authenticated user's collection"
    )
    public Page<GameResponseDto> getMyCollection(@ParameterObject Pageable pageable) {
        return collectionService.getMyCollection(pageable);
    }

    @PostMapping("/me/games/{gameId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(
            summary = "Add a game to my collection",
            description = "Adds an existing game to the collection by game id"
    )
    public GameResponseDto addGame(@PathVariable Long gameId) {
        return collectionService.addGame(gameId);
    }

    @PostMapping(
            value = "/me/games/manual",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(
            summary = "Create a private game and add it to my collection",
            description = "Creates a game visible only to the authenticated user"
    )
    public GameResponseDto addManualGame(
            @Valid @RequestPart("game") GameRequestDto requestDto,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        return collectionService.addManualGame(requestDto, file);
    }

    @DeleteMapping("/me/games/{gameId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(
            summary = "Remove a game from my collection",
            description = "Removes the game from the collection without deleting the game itself"
    )
    public void removeGame(@PathVariable Long gameId) {
        collectionService.removeGame(gameId);
    }

}
