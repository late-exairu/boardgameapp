package boardgameapp.user.service;

import boardgameapp.user.model.User;

public interface CurrentUserProvider {
    User getCurrentUser();

    User getCurrentUserForUpdate();
}
