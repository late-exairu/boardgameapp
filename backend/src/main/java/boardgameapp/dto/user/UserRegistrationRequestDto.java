package boardgameapp.dto.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserRegistrationRequestDto {
    @NotBlank
    @Email
    private String email;
    @NotBlank
    private String nickname;
    @Size(min = 6, max = 30)
    @NotNull
    private String password;
    @Size(min = 6, max = 30)
    @NotNull
    private String confirmPassword;
}
