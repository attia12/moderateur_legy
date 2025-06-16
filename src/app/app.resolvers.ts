import { inject } from '@angular/core';
import { NavigationService } from 'app/core/navigation/navigation.service';
import { MessagesService } from 'app/layout/common/messages/messages.service';
import { NotificationsService } from 'app/layout/common/notifications/notifications.service';
import { QuickChatService } from 'app/layout/common/quick-chat/quick-chat.service';
import { ShortcutsService } from 'app/layout/common/shortcuts/shortcuts.service';
import {forkJoin, switchMap, take} from 'rxjs';
import {UserService} from "./modules/users/domain/services/user.service";
import {Store} from "@ngrx/store";
import {TokenService} from "./modules/auth/domain/services/token.service";
import {selectToken} from "./store/auth.selectors";

export const initialDataResolver = () => {
    const messagesService = inject(MessagesService);
    const navigationService = inject(NavigationService);
    const notificationsService = inject(NotificationsService);

    const shortcutsService = inject(ShortcutsService);
    const userService=inject(UserService);
    const store = inject(Store);
    const tokenService = inject(TokenService);

    // Fork join multiple API endpoint calls to wait all of them to finish
    return store.select(selectToken).pipe(
        take(1),
        switchMap(token => {
            const userId = tokenService.getUserIdFromToken(token);



            return forkJoin([
                navigationService.get(),
                messagesService.getAll(),
                notificationsService.getAll(),

                shortcutsService.getAll(),
                userService.getUserProfile(userId),
            ]);
        })
    );
};
