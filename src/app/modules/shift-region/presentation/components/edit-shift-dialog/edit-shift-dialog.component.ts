import {Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import {ShiftData} from "../../../domain/models/request/update-shift-time-request";
import {FormsModule} from "@angular/forms";
import {NgIf} from "@angular/common";
import {ShiftStateService} from "../../../domain/services/shift-state.service";

@Component({
    selector: 'app-edit-shift-dialog',
    imports: [
        FormsModule,
        NgIf
    ],
    templateUrl: './edit-shift-dialog.component.html',
    standalone: true,
    styleUrl: './edit-shift-dialog.component.scss'
})
export class EditShiftDialogComponent {
    isSubmitting = false;

    constructor(
         @Inject(MAT_DIALOG_DATA) public data: any,
         public dialogRef: MatDialogRef<EditShiftDialogComponent>,
         private shiftService: ShiftStateService


    ) {

    }

    onSubmit() {
        if (this.isSubmitting) return;
        this.isSubmitting = true;

        const payload = {
            startTime: this.data.startTime,
            endTime: this.data.endTime,
            maxCouriers: this.data.maxCouriers
        };

        this.shiftService.updateShiftTime(this.data.shiftId, payload).subscribe({
            next: (updatedShift) => {
                this.dialogRef.close(updatedShift); // Pass updated data back to parent
            },
            error: (err) => {
                console.error('Error updating shift:', err);
                this.isSubmitting = false;
            }
        });
    }

    onCancel() {
         this.dialogRef.close();

    }

}
