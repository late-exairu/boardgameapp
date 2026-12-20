package boardgameapp.service;

import org.springframework.core.io.Resource;

public interface FileStorageService {
    void saveAvatar(Long userId, byte[] image);

    Resource loadAvatar(Long userId);

    void deleteAvatar(Long userId);
}
