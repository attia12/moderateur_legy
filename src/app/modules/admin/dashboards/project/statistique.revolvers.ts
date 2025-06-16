import { inject } from '@angular/core';

import { forkJoin } from 'rxjs';
import {StatistiqueService} from "../domain/services/statistique.service";


export const initialDataResolver = () => {
    const statistiqueService = inject(StatistiqueService);


    // Fork join multiple API endpoint calls to wait all of them to finish
    return forkJoin([
        statistiqueService.getData(),
        statistiqueService.loadDistributionByZone(),
       // statistiqueService.loadMonthlyCommissionRevenue()

    ]);
};
