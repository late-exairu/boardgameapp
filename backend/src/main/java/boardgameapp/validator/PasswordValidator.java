package boardgameapp.validator;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.lang.reflect.Field;
import java.util.Objects;

public class PasswordValidator implements ConstraintValidator<PasswordValid, Object> {
    private String password;
    private String confirmPassword;

    @Override
    public void initialize(PasswordValid constraintAnnotation) {
        this.password = constraintAnnotation.password();
        this.confirmPassword = constraintAnnotation.confirmPassword();
    }

    @Override
    public boolean isValid(Object o, ConstraintValidatorContext context) {
        if (o == null) {
            return true;
        }

        try {
            Field passwordField = o.getClass().getDeclaredField(password);
            Field confirmPasswordField = o.getClass().getDeclaredField(confirmPassword);
            passwordField.setAccessible(true);
            confirmPasswordField.setAccessible(true);

            Object passwordValue = passwordField.get(o);
            Object confirmValue = confirmPasswordField.get(o);

            boolean isValid = Objects.equals(passwordValue, confirmValue);

            if (!isValid) {
                context.disableDefaultConstraintViolation();
                context.buildConstraintViolationWithTemplate(
                        context.getDefaultConstraintMessageTemplate()
                        )
                        .addPropertyNode(confirmPassword)
                        .addConstraintViolation();
            }

            return isValid;
        } catch (NoSuchFieldException | IllegalAccessException e) {
            throw new RuntimeException(e);
        }
    }
}
