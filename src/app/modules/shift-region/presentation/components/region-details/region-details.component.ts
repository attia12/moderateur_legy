import {ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, signal} from '@angular/core';
import {RegionStoreService} from "../../../domain/services/region-store.service";
import {NgClass} from "@angular/common";
import {MatIcon} from "@angular/material/icon";
import {MatButton} from "@angular/material/button";
import Swal from "sweetalert2";
import {ShiftService} from "../../../domain/services/shift.service";
import {Region} from "../../../domain/models/region-request";
import {DeliveryPerson, DeliveryPersonneComponent} from "../../pages/delivery-personne/delivery-personne.component";
import {Restaurant, RestaurantComponent} from "../../pages/restaurant/restaurant.component";
import {list} from "postcss";

@Component({
    selector: 'app-region-details',
    imports: [

        MatIcon,
        MatButton,
        NgClass,
        DeliveryPersonneComponent,
        RestaurantComponent
    ],
    templateUrl: './region-details.component.html',
    standalone: true,
    styleUrl: './region-details.component.scss',
    changeDetection:ChangeDetectionStrategy.OnPush
})
export class RegionDetailsComponent {
    activeTab = signal<'details' | 'restaurants' | 'delivery'>('details');
    private regionStore = inject(RegionStoreService);
    private regionService = inject(ShiftService);
    region = computed(() => this.regionStore.selectedRegion());

    maxCapacity = 3;
    assignedDelivery = signal<DeliveryPerson[]>([
        // { id: '1', fullName: 'John Doe', email: 'john@example.com' },
    ]);
    availableDelivery = signal<DeliveryPerson[]>([
        { id: '2', fullName: 'Jane Smith', email: 'jane@example.com' },
        { id: '3', fullName: 'Robert Brown', email: 'robert@example.com' },
    ]);
    assignedRestaurants = signal<Restaurant[]>([
        // { id: '1', name: 'La Brasserie', address: '78 Boulevard Saint-Michel' }
    ]);
    availableRestaurants = signal<Restaurant[]>([
        // { id: '2', name: 'Chez Marcel', address: '15 Place de la Bastille' },
        // { id: '3', name: 'Le Gourmet', address: '33 Rue Saint-Honoré' }
    ]);
    constructor() {

        effect(() => {
            const region = this.region();

            if (region) {
                this.loadRestaurantData(region.id);
                this.loadDriverData(region.id);
            }
        });
    }
    private loadRestaurantData(zoneId: string) {
        this.regionService.getAssignedRestaurants(zoneId).subscribe(restaurants => {
            this.assignedRestaurants.set(restaurants);
        });

        this.regionService.getAvailableNonAssignedRestaurants(zoneId).subscribe(restaurants => {
            this.availableRestaurants.set(restaurants);
        });
    }



    deleteRegion(id: string) {
        if (!id) return;
        Swal.fire({
            title: 'Êtes-vous sûr ?',
            text: "Cette action supprimera définitivement la zone.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer !',
            cancelButtonText: 'Annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                this.regionService.deleteRegion(id).subscribe(() => {
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'success',
                        title: 'Zone supprimée avec succès',
                        showConfirmButton: false,
                        timer: 2000
                    });
                    this.regionStore.selectRegion(null);


                });
            }
        });


    }

    editRegion(r: Region) {
        this.regionStore.triggerEdit(r);

    }
    onAssign(person: any) {

        this.availableDelivery.update(list => list.filter(p => p.id !== person.id));
        this.assignedDelivery.update(list => [...list, person]);
    }

    onUnAssign(person: any) {
        this.assignedDelivery.update(list => list.filter(p => p.id !== person.id));
        this.availableDelivery.update(list => [...list, person]);

    }

    onAssignRestaurant(restaurant: Restaurant) {
        this.availableRestaurants.update(list => list.filter(r => r.id !==restaurant.id));
        this.assignedRestaurants.update(list => [...list, restaurant]);


    }

    onUnassignRestaurant(restaurant: Restaurant) {
        this.assignedRestaurants.update(list => list.filter(r => r.id !== restaurant.id));
        this.availableRestaurants.update(list => [...list, restaurant]);


    }


    private loadDriverData(zoneId: string) {
        this.regionService.getAssignedDrivers(zoneId).subscribe(drivers => {
            console.log("drivers", drivers);
            this.assignedDelivery.set(drivers);
        });

        // Optional: if you have available drivers too
        // this.regionService.getAvailableDrivers(zoneId).subscribe(drivers => {
        //     this.availableDelivery.set(drivers);
        // });
    }
}
