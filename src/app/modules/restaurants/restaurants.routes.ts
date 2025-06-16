import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import {AccueilRestaurantsComponent} from "./accueil-restaurants/accueil-restaurants.component";
import {RestaurantService} from "./domain/services/restaurant.service";

export default [
    {
        path: '',
        component: AccueilRestaurantsComponent,
        resolve: {

            restaurants    : () => inject(RestaurantService).getRestaurants()
        }

    },
] as Routes;
