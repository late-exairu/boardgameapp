package boardgameapp.common.storage.impl;

import boardgameapp.common.exception.EntityNotFoundException;
import boardgameapp.common.exception.ErrorCode;
import boardgameapp.common.exception.FileStorageException;
import boardgameapp.common.storage.FileStorageService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

@Service
public class FileStorageServiceImpl implements FileStorageService {
    private final Path avatarDirectory;
    private final Path gameImageDirectory;

    public FileStorageServiceImpl(
            @Value("${app.storage.path}") String storagePath
    ) {
        Path root = Path.of(storagePath)
                .toAbsolutePath()
                .normalize();

        this.avatarDirectory = root.resolve("avatars");
        this.gameImageDirectory = root.resolve("games");

        try {
            Files.createDirectories(avatarDirectory);
            Files.createDirectories(gameImageDirectory);
        } catch (IOException e) {
            throw new FileStorageException(
                    "Cannot initialize avatar storage", e
            );
        }
    }

    @Override
    public void saveAvatar(Long userId, byte[] image) {
        saveImage(getAvatarPath(userId), image);
    }

    @Override
    public Resource loadAvatar(Long userId) {
        return loadImage(
                getAvatarPath(userId),
                ErrorCode.AVATAR_NOT_FOUND
        );
    }

    @Override
    public void deleteAvatar(Long userId) {
        deleteImage(getAvatarPath(userId));
    }

    @Override
    public void saveGameImage(Long gameId, byte[] image) {
        saveImage(getGameImagePath(gameId), image);
    }

    @Override
    public Resource loadGameImage(Long gameId) {
        return loadImage(
                getGameImagePath(gameId),
                ErrorCode.GAME_IMAGE_NOT_FOUND
        );
    }

    @Override
    public void deleteGameImage(Long gameId) {
        deleteImage(getGameImagePath(gameId));
    }

    private Path getAvatarPath(Long userId) {
        return avatarDirectory.resolve(userId + ".jpg");
    }

    private Path getGameImagePath(Long gameId) {
        return gameImageDirectory.resolve(gameId + ".jpg");
    }

    private void saveImage(Path path, byte[] image) {
        try {
            Path temporaryFile = Files.createTempFile(
                    path.getParent(),
                    "image-",
                    ".tmp"
            );

            try {
                Files.write(temporaryFile, image);

                Files.move(
                        temporaryFile,
                        path,
                        StandardCopyOption.REPLACE_EXISTING,
                        StandardCopyOption.ATOMIC_MOVE
                );
            } finally {
                Files.deleteIfExists(temporaryFile);
            }
        } catch (IOException e) {
            throw new FileStorageException(
                    "Cannot save image", e
            );
        }
    }

    private Resource loadImage(Path path, ErrorCode errorCode) {
        if (!Files.isRegularFile(path)) {
            throw new EntityNotFoundException(
                    errorCode,
                    "Image not found"
            );
        }

        return new FileSystemResource(path);
    }

    private void deleteImage(Path path) {
        try {
            Files.deleteIfExists(path);
        } catch (IOException e) {
            throw new FileStorageException(
                    "Cannot delete avatar", e
            );
        }
    }
}
