package boardgameapp.common.exception;

import java.time.LocalDateTime;

public record ErrorResponse(
        LocalDateTime timestamp,
        int status,
        ErrorCode code,
        String message
) {
}
