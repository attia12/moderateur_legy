import {ChangeDetectionStrategy, Component, EventEmitter, inject, input, Output, output} from '@angular/core';
import {CdkDragDrop, DragDropModule, moveItemInArray} from "@angular/cdk/drag-drop";
import {DeliveryPerson} from "../delivery-personne/delivery-personne.component";
import {ShiftService} from "../../../domain/services/shift.service";
import Swal from "sweetalert2";
export interface Restaurant {


    id: string;
    zoneId: string;
    nom: string;
    adresse: string;
    email: string;
    telephone: string;
    longitude: number;
    latitude: number;
}
@Component({
    selector: 'app-restaurant',
    imports: [DragDropModule,],
    templateUrl: './restaurant.component.html',
    standalone: true,
    styleUrl: './restaurant.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class RestaurantComponent {
    zoneId= input<string>();
    assignedRestaurants= input<Restaurant[]>();
    availableRestaurants= input<Restaurant[]>();
     assign = output<Restaurant>();
    unassign = output<Restaurant>();
    private shiftService = inject(ShiftService);



    assignRestaurant(restaurant: Restaurant) {
        this.shiftService.assignRestaurantToZone(this.zoneId(), restaurant.id).subscribe({
            next: () => {
                this.assign.emit(restaurant);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: `✅ Restaurant ${restaurant.nom} assigned successfully!`,
                    showConfirmButton: false,
                    timer: 2000
                });
            },
            error: (err) => {
                console.error('Error assigning restaurant', err);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'error',
                    title: `❌ Failed to assign ${restaurant.nom}`,
                    text: err?.error?.message || 'An unexpected error occurred.',
                    showConfirmButton: false,
                    timer: 3000
                });
            }
        });
    }

    unassignRestaurant(restaurant: Restaurant) {
        this.shiftService.unassignRestaurantFromZone(this.zoneId(), restaurant.id).subscribe({
            next: () => {
                this.unassign.emit(restaurant);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: `✅ Restaurant ${restaurant.nom} unassigned successfully!`,
                    showConfirmButton: false,
                    timer: 2000
                });
            },
            error: (err) => {
                console.error('Error unassigning restaurant', err);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'error',
                    title: `❌ Failed to unassign ${restaurant.nom}`,
                    text: err?.error?.message || 'An unexpected error occurred.',
                    showConfirmButton: false,
                    timer: 3000
                });
            }
        });
    }

    drop(event: CdkDragDrop<Restaurant[]>) {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            const movedRestaurant = event.previousContainer.data[event.previousIndex];

            if (event.container.id === 'assignedListRestaurant') {
                this.assignRestaurant(movedRestaurant);
            } else if (event.container.id === 'availableListRestaurant') {
                this.unassignRestaurant(movedRestaurant);
            }
        }
    }
}
