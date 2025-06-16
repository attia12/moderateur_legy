import { Component } from '@angular/core';
import {ShiftCalendarComponent} from "../../components/shift-calendar/shift-calendar.component";
import {PendingShiftRequestsComponent} from "../../components/pending-shift-requests/pending-shift-requests.component";

@Component({
    selector: 'app-shift-demand',
    imports: [
        ShiftCalendarComponent,
        PendingShiftRequestsComponent
    ],
    templateUrl: './shift-demand.component.html',
    standalone: true,
    styleUrl: './shift-demand.component.scss'
})
export class ShiftDemandComponent {

}
