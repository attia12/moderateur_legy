import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {ShiftStateService} from "../../../domain/services/shift-state.service";
import {DatePipe, NgStyle} from "@angular/common";

@Component({
    selector: 'app-pending-shift-requests',
    imports: [
        NgStyle,
        DatePipe
    ],
    templateUrl: './pending-shift-requests.component.html',
    standalone: true,
    styleUrl: './pending-shift-requests.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PendingShiftRequestsComponent {
    private state = inject(ShiftStateService);
    filteredShifts = this.state.filteredShifts;


}
