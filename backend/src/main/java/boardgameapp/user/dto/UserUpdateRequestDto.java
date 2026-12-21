package boardgameapp.user.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserUpdateRequestDto {
    @Size(min = 6, max = 30)
    @Pattern(
            regexp = "^[a-zA-Z0-9_]+$",
            message = "Nickname can contain only letters, numbers and underscores"
    )
    private String nickname;

    @Size(max = 50)
    private String firstName;

    @Size(max = 50)
    private String lastName;

    @Size(max = 1000)
    private String description;

    @Size(max = 100)
    private String city;
}
