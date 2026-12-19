package boardgameapp.dto.user;

import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserProfileResponseDto {
    private Long id;
    private String email;
    private String nickname;
    private String firstName;
    private String lastName;
    private String avatarUrl;
    private String description;
    private String city;
    private LocalDateTime createdAt;
}
