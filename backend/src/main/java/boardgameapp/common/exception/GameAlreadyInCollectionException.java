package boardgameapp.common.exception;

public class GameAlreadyInCollectionException extends RuntimeException {
    public GameAlreadyInCollectionException(String message) {
        super(message);
    }
}
