package boardgameapp.dto.user;

import boardgameapp.validator.PasswordValid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@PasswordValid(
        password = "newPassword",
        confirmPassword = "confirmPassword",
        message = "Passwords do not match"
)
public class ChangePasswordRequestDto {
    @NotBlank
    private String currentPassword;

    @NotBlank
    @Size(min = 6, max = 30)
    private String newPassword;

    @NotBlank
    @Size(min = 6, max = 30)
    private String confirmPassword;
}
