package boardgameapp.common.exception;

import lombok.Getter;

@Getter
public class RegistrationException extends RuntimeException {
    private final ErrorCode code;

    public RegistrationException(ErrorCode code, String message) {
        super(message);
        this.code = code;
    }
}
