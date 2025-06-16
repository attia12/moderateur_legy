import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { ProjectComponent } from 'app/modules/admin/dashboards/project/project.component';
import {initialDataResolver} from "./statistique.revolvers";



export default [
    {
        path: '',
        component: ProjectComponent,
        resolve: {
            initialData: initialDataResolver
        },
    },
] as Routes;
