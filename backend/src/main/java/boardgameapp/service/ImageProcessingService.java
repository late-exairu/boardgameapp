package boardgameapp.service;

import org.springframework.web.multipart.MultipartFile;

public interface ImageProcessingService {

    byte[] processAvatar(MultipartFile file);

}
