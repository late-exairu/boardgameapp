package boardgameapp.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequestDto(
        @NotBlank @Size(max = 128) String token,
        @NotBlank @Size(min = 6, max = 30) String newPassword
) {
    @Override
    public String toString() {
        return "ResetPasswordRequestDto[REDACTED]";
    }
}
