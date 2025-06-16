import { Routes } from '@angular/router';
import {ShiftRegionComponent} from "./shift-region/shift-region.component";
import {ShiftsOverviewComponent} from "./presentation/pages/shifts-overview/shifts-overview.component";
import {ShiftByZoneComponent} from "./presentation/pages/shift-by-zone/shift-by-zone.component";








export default [
    {
        path: '',
        component: ShiftRegionComponent,


    },
    {
        path: 'shifts-overview',
        component: ShiftsOverviewComponent
    },
    {
        path: 'shift-by-zone',
        component: ShiftByZoneComponent
    }
] as Routes;
