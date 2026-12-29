package boardgameapp.common.storage.impl;

import boardgameapp.common.exception.InvalidImageException;
import boardgameapp.common.storage.ImageProcessingService;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Iterator;
import java.util.Locale;
import java.util.Set;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import net.coobird.thumbnailator.Thumbnails;
import net.coobird.thumbnailator.geometry.Positions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImageProcessingServiceImpl implements ImageProcessingService {
    @Value("${app.image.max-pixels}")
    private long maxPixels;
    @Value("${app.image.format}")
    private String imageFormat;
    @Value("${app.avatar.size}")
    private int avatarSize;
    @Value("${app.avatar.quality}")
    private double avatarQuality;
    @Value("${app.avatar.max-bytes}")
    private long avatarMaxBytes;
    @Value("${app.game.image.size}")
    private int gameImageSize;
    @Value("${app.game.image.quality}")
    private double gameImageQuality;
    @Value("${app.game.image.max-bytes}")
    private long gameImageMaxBytes;

    @Override
    public byte[] processAvatar(MultipartFile file) {
        return processImage(
                file,
                avatarSize,
                avatarQuality,
                avatarMaxBytes,
                true
        );
    }

    @Override
    public byte[] processGameImage(MultipartFile file) {
        return processImage(
                file,
                gameImageSize,
                gameImageQuality,
                gameImageMaxBytes,
                false
        );
    }

    private BufferedImage readImage(InputStream input) throws IOException {
        try (ImageInputStream stream = ImageIO.createImageInputStream(input)) {
            if (stream == null) {
                throw new InvalidImageException("Cannot read image");
            }

            Iterator<ImageReader> imageReaders = ImageIO.getImageReaders(stream);

            if (!imageReaders.hasNext()) {
                throw new InvalidImageException("Invalid image file");
            }

            ImageReader reader = imageReaders.next();

            try {
                reader.setInput(stream);

                String format = reader.getFormatName()
                        .toLowerCase(Locale.ROOT);

                if (!Set.of("jpg", "jpeg", "png").contains(format)) {
                    throw new InvalidImageException(
                            "Only JPG and PNG images are supported"
                    );
                }

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);

                if (width <= 0 || height <= 0
                        || (long) width * height > maxPixels) {
                    throw new InvalidImageException(
                            "Image resolution is too large"
                    );
                }

                return reader.read(0);
            } finally {
                reader.dispose();
            }
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidImageException(
                    "Image file can't be empty"
            );
        }
    }

    private byte[] processImage(
            MultipartFile file,
            int size,
            double quality,
            long maxBytes,
            boolean crop
    ) {
        validateFile(file);

        try (InputStream input = file.getInputStream();
                ByteArrayOutputStream output = new ByteArrayOutputStream()) {

            BufferedImage image = readImage(input);

            Thumbnails.Builder<BufferedImage> builder = Thumbnails.of(image)
                    .size(size, size)
                    .outputFormat(imageFormat)
                    .outputQuality(quality);

            if (crop) {
                builder.crop(Positions.CENTER);
            }

            builder.toOutputStream(output);

            if (output.size() > maxBytes) {
                throw new InvalidImageException(
                        "Processed image is too large"
                );
            }

            return output.toByteArray();
        } catch (IOException e) {
            throw new InvalidImageException("Unable to process image", e);
        }
    }
}
