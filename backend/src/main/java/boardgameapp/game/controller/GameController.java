package boardgameapp.game.controller;

import boardgameapp.game.dto.GameResponseDto;
import boardgameapp.game.service.GameService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/games")
@RequiredArgsConstructor
@Tag(
        name = "Game API",
        description = "Game catalog and search"
)
public class GameController {
    private final GameService gameService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(
            summary = "Get all public games",
            description = "Returns a page of public games"
    )
    public Page<GameResponseDto> findAll(
            @ParameterObject Pageable pageable
    ) {
        return gameService.findAll(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(
            summary = "Get game by id",
            description = "Returns a public game or the authenticated user's private game"
    )
    public GameResponseDto findGameById(@PathVariable Long id) {
        return gameService.findGameById(id);
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(
            summary = "Search public games by title",
            description = "Returns public games matching part of the title, ignoring case"
    )
    public Page<GameResponseDto> search(
            @RequestParam
            @NotBlank(message = "Title must not be blank")
            @Size(max = 255, message = "Title must not exceed 255 characters")
            String title,
            @ParameterObject Pageable pageable
    ) {
        return gameService.search(title, pageable);
    }

    @GetMapping(
            value = "/{id}/image",
            produces = MediaType.IMAGE_JPEG_VALUE
    )
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(
            summary = "Get game image",
            description = "Returns the cover image of an accessible game"
    )
    public Resource getGameImage(@PathVariable Long id) {
        return gameService.getGameImage(id);
    }

}
