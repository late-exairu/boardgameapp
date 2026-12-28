package boardgameapp.common.exception;

import lombok.Getter;

@Getter
public class PasswordChangeException extends RuntimeException {
    private final ErrorCode code;

    public PasswordChangeException(ErrorCode code, String message) {
        super(message);
        this.code = code;
    }
}
