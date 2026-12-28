package boardgameapp.common.exception;

import java.time.LocalDateTime;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.validation.ObjectError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@Slf4j
@ControllerAdvice
public class CustomGlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request
    ) {
        String message = ex.getBindingResult().getAllErrors().stream()
                .map(this::getErrorsMessage)
                .collect(Collectors.joining("; "));
        return validationError(headers, status, message);
    }

    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(
            HandlerMethodValidationException ex,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request
    ) {
        if (ex.isForReturnValue()) {
            return super.handleHandlerMethodValidationException(ex, headers, status, request);
        }
        String message = ex.getAllErrors().stream()
                .map(MessageSourceResolvable::getDefaultMessage)
                .collect(Collectors.joining("; "));
        return validationError(headers, status, message);
    }

    private ResponseEntity<Object> validationError(
            HttpHeaders headers,
            HttpStatusCode status,
            String message
    ) {
        ErrorResponse response = new ErrorResponse(
                LocalDateTime.now(), status.value(), ErrorCode.VALIDATION_ERROR, message
        );
        return new ResponseEntity<>(response, headers, status);
    }

    private String getErrorsMessage(ObjectError error) {
        if (error instanceof FieldError fieldError) {
            return fieldError.getField() + " " + fieldError.getDefaultMessage();
        }
        return error.getDefaultMessage();
    }

    @Override
    protected ResponseEntity<Object> createResponseEntity(
            Object body,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request
    ) {
        ErrorCode code = switch (status.value()) {
            case 400 -> ErrorCode.VALIDATION_ERROR;
            case 404 -> ErrorCode.RESOURCE_NOT_FOUND;
            case 405 -> ErrorCode.METHOD_NOT_ALLOWED;
            case 413 -> ErrorCode.PAYLOAD_TOO_LARGE;
            case 415 -> ErrorCode.UNSUPPORTED_MEDIA_TYPE;
            default -> status.is5xxServerError()
                    ? ErrorCode.INTERNAL_SERVER_ERROR : ErrorCode.REQUEST_ERROR;
        };
        HttpStatus httpStatus = HttpStatus.resolve(status.value());
        String message = httpStatus == null ? "Request failed" : httpStatus.getReasonPhrase();
        ErrorResponse response = new ErrorResponse(
                LocalDateTime.now(), status.value(), code, message
        );
        return new ResponseEntity<>(response, headers, status);
    }

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleEntityNotFound(
            EntityNotFoundException ex
    ) {
        return buildErrorResponse(
                HttpStatus.NOT_FOUND,
                ex.getCode(),
                ex.getMessage()
        );
    }

    @ExceptionHandler(NicknameAlreadyExistsException.class)
    public ResponseEntity<ErrorResponse> handleNicknameAlreadyExists(
            NicknameAlreadyExistsException ex
    ) {
        return buildErrorResponse(
                HttpStatus.CONFLICT,
                ErrorCode.NICKNAME_TAKEN,
                ex.getMessage()
        );
    }

    @ExceptionHandler(PasswordChangeException.class)
    public ResponseEntity<ErrorResponse> handlePasswordChange(
            PasswordChangeException ex
    ) {
        return buildErrorResponse(
                HttpStatus.BAD_REQUEST,
                ex.getCode(),
                ex.getMessage()
        );
    }

    @ExceptionHandler(RegistrationException.class)
    public ResponseEntity<ErrorResponse> handleRegistration(
            RegistrationException ex
    ) {
        return buildErrorResponse(
                HttpStatus.CONFLICT,
                ex.getCode(),
                ex.getMessage()
        );
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleBadCredentials(
            BadCredentialsException ex
    ) {
        return buildErrorResponse(
                HttpStatus.UNAUTHORIZED,
                ErrorCode.INVALID_CREDENTIALS,
                "Invalid email or password"
        );
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponse> handleAuthentication(
            AuthenticationException ex
    ) {
        return buildErrorResponse(
                HttpStatus.UNAUTHORIZED,
                ErrorCode.AUTHENTICATION_REQUIRED,
                "Authentication is required"
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(
            AccessDeniedException ex
    ) {
        return buildErrorResponse(
                HttpStatus.FORBIDDEN,
                ErrorCode.ACCESS_DENIED,
                "Access denied"
        );
    }

    @ExceptionHandler(InvalidRefreshTokenException.class)
    public ResponseEntity<ErrorResponse> handleInvalidRefreshToken(
            InvalidRefreshTokenException ex
    ) {
        return buildErrorResponse(
                HttpStatus.UNAUTHORIZED,
                ErrorCode.INVALID_REFRESH_TOKEN,
                ex.getMessage()
        );
    }

    @ExceptionHandler(GameAlreadyInCollectionException.class)
    public ResponseEntity<ErrorResponse> handleGameAlreadyInCollection(
            GameAlreadyInCollectionException ex
    ) {
        return buildErrorResponse(
                HttpStatus.CONFLICT,
                ErrorCode.GAME_ALREADY_IN_COLLECTION,
                ex.getMessage()
        );
    }

    @ExceptionHandler(InvalidImageException.class)
    public ResponseEntity<ErrorResponse> handleInvalidImage(
            InvalidImageException ex
    ) {
        return buildErrorResponse(
                HttpStatus.BAD_REQUEST,
                ErrorCode.INVALID_IMAGE,
                ex.getMessage()
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrityViolation(
            DataIntegrityViolationException ex
    ) {
        if (ex.getCause() instanceof ConstraintViolationException violation) {
            String constraint = violation.getConstraintName();
            if (constraint != null) {
                String name = constraint.substring(constraint.lastIndexOf('.') + 1);
                return switch (name) {
                    case "uk_users_email" -> buildErrorResponse(
                            HttpStatus.CONFLICT,
                            ErrorCode.EMAIL_TAKEN,
                            "User with this email already exists"
                    );
                    case "uk_users_nickname" -> buildErrorResponse(
                            HttpStatus.CONFLICT,
                            ErrorCode.NICKNAME_TAKEN,
                            "User with this nickname already exists"
                    );
                    case "uk_users_games_user_game" -> buildErrorResponse(
                            HttpStatus.CONFLICT,
                            ErrorCode.GAME_ALREADY_IN_COLLECTION,
                            "Game is already in your collection"
                    );
                    default -> handleUnexpectedException(ex);
                };
            }
        }
        return handleUnexpectedException(ex);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpectedException(Exception ex) {
        log.error("Unexpected error", ex);
        return buildErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                ErrorCode.INTERNAL_SERVER_ERROR,
                "Internal server error"
        );
    }

    private ResponseEntity<ErrorResponse> buildErrorResponse(
            HttpStatus status,
            ErrorCode code,
            String message
    ) {
        ErrorResponse response = new ErrorResponse(
                LocalDateTime.now(),
                status.value(),
                code,
                message
        );

        return ResponseEntity.status(status).body(response);
    }
}
