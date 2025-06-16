import { inject } from '@angular/core';

import { forkJoin } from 'rxjs';
import {UserService} from "./domain/services/user.service";

export const initialDataResolver = () => {
    const userService = inject(UserService);


    // Fork join multiple API endpoint calls to wait all of them to finish
    return forkJoin([
        userService.getData(),
       userService.getActiveUserCount(),
        userService.getConnectedUserSummary(),


    ]);
};
