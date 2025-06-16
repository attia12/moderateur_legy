import {Injectable, signal} from '@angular/core';
import {Region} from "../models/region-request";
import {BehaviorSubject, Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class RegionStoreService {

    selectedRegion = signal<Region | null>(null);
    private editTrigger = new BehaviorSubject<Region | null>(null);

    selectRegion(region: Region | null): void {
        this.selectedRegion.set(region);
    }
    get editTriggered$(): Observable<Region | null> {
        return this.editTrigger.asObservable();
    }
    triggerEdit(region: Region): void {
        this.editTrigger.next(region);
    }

    clearEditTrigger(): void {
        this.editTrigger.next(null);
    }
    /**
     * Update selected region with partial changes (e.g., increment restaurant count)
     */
    updateSelectedRegion(updated: Partial<Region>): void {
        const current = this.selectedRegion();
        if (current) {
            this.selectedRegion.set({
                ...current,
                maxCapacity: updated.maxCapacity ?? current.maxCapacity,
                nbrAssignedDrivers: updated.nbrAssignedDrivers ?? current.nbrAssignedDrivers,
                nbrRestaurants: updated.nbrRestaurants ?? current.nbrRestaurants,
            });
        }
    }

    getSelectedRegion() {
        return this.selectedRegion.asReadonly();
    }
}
