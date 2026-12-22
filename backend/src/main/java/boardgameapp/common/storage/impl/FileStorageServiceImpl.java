package boardgameapp.common.storage.impl;

import boardgameapp.common.exception.EntityNotFoundException;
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

    public FileStorageServiceImpl(
            @Value("${app.storage.path}") String storagePath
    ) {
        this.avatarDirectory = Path.of(storagePath)
                .toAbsolutePath()
                .normalize()
                .resolve("avatars");

        try {
            Files.createDirectories(avatarDirectory);
        } catch (IOException e) {
            throw new FileStorageException(
                    "Cannot initialize avatar storage", e
            );
        }
    }

    @Override
    public void saveAvatar(Long userId, byte[] image) {
        Path avatarPath = getAvatarPath(userId);
        try {
            Path temporaryFile = Files.createTempFile(
                    avatarDirectory,
                    "avatar-",
                    ".tmp"
            );

            try {
                Files.write(temporaryFile, image);

                Files.move(
                        temporaryFile,
                        avatarPath,
                        StandardCopyOption.REPLACE_EXISTING,
                        StandardCopyOption.ATOMIC_MOVE
                );
            } finally {
                Files.deleteIfExists(temporaryFile);
            }

        } catch (IOException e) {
            throw new FileStorageException(
                    "Cannot save avatar", e
            );
        }
    }

    @Override
    public Resource loadAvatar(Long userId) {
        Path avatarPath = getAvatarPath(userId);
        if (!Files.isRegularFile(avatarPath)) {
            throw new EntityNotFoundException(
                    "Can't find avatar images"
            );
        }
        return new FileSystemResource(avatarPath);
    }

    @Override
    public void deleteAvatar(Long userId) {
        Path avatarPath = getAvatarPath(userId);
        try {
            Files.deleteIfExists(avatarPath);
        } catch (IOException e) {
            throw new FileStorageException(
                    "Cannot delete avatar", e
            );
        }
    }

    private Path getAvatarPath(Long userId) {
        return avatarDirectory.resolve(userId + ".jpg");
    }
}
