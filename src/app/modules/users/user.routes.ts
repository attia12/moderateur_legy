import { Routes } from '@angular/router';


import {ListUsersComponent} from "./list-users/list-users.component";
import {initialDataResolver} from "./user.revolvers";
import {ProfilePageComponent} from "./presentation/pages/profile-page/profile-page.component";






export default [
    {
        path: '',

        resolve: {
        initialData: initialDataResolver
        },
        children:[
            {
                path: '',
                component: ListUsersComponent
            },
            {
                path: 'profile',
                component: ProfilePageComponent
            }

        ]

    },


] as Routes;
