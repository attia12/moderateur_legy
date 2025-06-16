import {
    ChangeDetectionStrategy,
    Component,
    EventEmitter,
    Input,

    Output,

} from '@angular/core';
import {CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem} from "@angular/cdk/drag-drop";
export interface DeliveryPerson {
    id: string;
    fullName: string;
    email: string;
}
@Component({
    selector: 'app-delivery-personne',
    imports: [
        DragDropModule,
    ],
    templateUrl: './delivery-personne.component.html',
    standalone: true,
    styleUrl: './delivery-personne.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DeliveryPersonneComponent {
    @Input() maxCapacity!: number;
    @Input() assignedDelivery: DeliveryPerson[] = [];
    @Input() availableDelivery: DeliveryPerson[] = [];

    @Output() assign = new EventEmitter<DeliveryPerson>();
    @Output() unassign = new EventEmitter<DeliveryPerson>();


    drop(event: CdkDragDrop<DeliveryPerson[]>) {
        if (event.previousContainer === event.container) {
            // Just reorder inside the same list — this is safe here
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            // Only emit events to notify parent of moves, DO NOT mutate input arrays here!
            const movedPerson = event.previousContainer.data[event.previousIndex];
            if (event.container.id === 'assignedList') {
                this.assign.emit(movedPerson);

            } else if (event.container.id === 'availableList') {
                this.unassign.emit(movedPerson);
            }

        }
    }

}
