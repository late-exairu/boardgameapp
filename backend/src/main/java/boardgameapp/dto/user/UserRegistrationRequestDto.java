package boardgameapp.dto.user;

import boardgameapp.validator.PasswordValid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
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
    @Size(min = 6, max = 30)
    @Pattern(
            regexp = "^[a-zA-Z0-9_]+$",
            message = "Nickname can contain only letters, numbers and underscores"
    )
    private String nickname;
    @NotBlank
    @Size(min = 6, max = 30)
    private String password;
    @NotBlank
    @Size(min = 6, max = 30)
    private String confirmPassword;
}
