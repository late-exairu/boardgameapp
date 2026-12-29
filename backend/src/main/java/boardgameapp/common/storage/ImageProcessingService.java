package boardgameapp.common.storage;

import org.springframework.web.multipart.MultipartFile;

public interface ImageProcessingService {

    byte[] processAvatar(MultipartFile file);

    byte[] processGameImage(MultipartFile file);

}
