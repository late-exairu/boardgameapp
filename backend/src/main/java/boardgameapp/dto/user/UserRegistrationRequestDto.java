package boardgameapp.dto.user;

import boardgameapp.validator.PasswordValid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@PasswordValid(
        password = "password",
        confirmPassword = "confirmPassword",
        message = "Passwords do not match"
)
public class UserRegistrationRequestDto {
    @NotBlank
    @Email
    private String email;
    @NotBlank
    private String nickname;
    @NotNull
    @Size(min = 6, max = 30)
    private String password;
    @NotNull
    @Size(min = 6, max = 30)
    private String confirmPassword;
}
