import {Component, Inject} from '@angular/core';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent, MatDialogRef,
    MatDialogTitle
} from "@angular/material/dialog";

import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {MatButton} from "@angular/material/button";
import {FormsModule} from "@angular/forms";

import {MatIcon} from "@angular/material/icon";
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import {ShiftStateService} from "../../../domain/services/shift-state.service";
import {finalize} from "rxjs";
import {Router} from "@angular/router";
export interface AddShiftDialogData {
    zoneId: string;
    zoneName: string;
}
@Component({
    selector: 'app-add-shift-dialog',
    imports: [
        MatDialogTitle,
        MatDialogContent,



        MatDialogActions,
        MatDatepicker,
        MatButton,
        MatDialogClose,
        FormsModule,
        MatDatepickerInput,

        MatIcon,
        MatProgressSpinner,


    ],
    templateUrl: './add-shift-dialog.component.html',
    standalone: true,
    styleUrl: './add-shift-dialog.component.scss'
})

export class AddShiftDialogComponent {
    zoneName: string;
    selectedDate: Date = new Date();
    isLoading = false;
    isSuccess = false;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: AddShiftDialogData,
        private dialogRef: MatDialogRef<AddShiftDialogComponent>,
        private shiftService: ShiftStateService,
        private router: Router
    ) {
        this.zoneName = data.zoneName;

        //this.setDefaultToNextMonday();
    }

    private setDefaultToNextMonday() {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
        const nextMonday = new Date(today);
        nextMonday.setDate(today.getDate() + daysUntilMonday);
        this.selectedDate = nextMonday;
    }

    confirm() {
        if (this.isLoading || this.isSuccess) return;

        this.isLoading = true;
        const safeDate = (this.selectedDate instanceof Date) ? this.selectedDate : new Date(this.selectedDate);


        this.shiftService.generateShiftsForWeek(this.data.zoneId, safeDate)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe({
                next: (response) => {
                    this.isSuccess = true;

                    setTimeout(() => {
                        this.shiftService.setShifts(response);
                        this.dialogRef.close({
                            zoneId: this.data.zoneId,
                            zoneName: this.zoneName,
                            date: this.selectedDate,
                            success: true
                        });
                        this.router.navigate(['/dashboards/shift-region/shifts-overview']);
                    }, 1500);
                },
                error: (error) => {
                    console.error('Error creating shifts:', error);
                    this.showErrorMessage('Erreur lors de la création des shifts. Veuillez réessayer.');
                }
            });
    }

    private showErrorMessage(message: string) {
        // Replace this with a snackbar or toast if you prefer
        alert(message);
    }

}
